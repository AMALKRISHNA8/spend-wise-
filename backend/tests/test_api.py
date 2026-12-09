import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.seed import seed_initial_data


def make_test_client(db_path: str):
    engine = create_engine(
        f"sqlite:///{db_path}", connect_args={"check_same_thread": False}
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()

    def override_get_db():
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app), engine


def test_health_and_categories(tmp_path):
    db_file = tmp_path / "test_health.db"
    client, engine = make_test_client(str(db_file))
    try:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        cats = client.get("/api/categories")
        assert cats.status_code == 200
        names = {c["name"] for c in cats.json()}
        assert "Salary" in names
        assert "Groceries" in names
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def test_transaction_crud_validation_and_dashboard_updates(tmp_path):
    db_file = tmp_path / "test_crud.db"
    client, engine = make_test_client(str(db_file))
    try:
        categories = client.get("/api/categories").json()
        groceries_id = next(c["id"] for c in categories if c["name"] == "Groceries")
        salary_id = next(c["id"] for c in categories if c["name"] == "Salary")

        before_summary = client.get("/api/dashboard/summary?month=2026-12").json()

        # Negative or zero amount must fail validation
        bad_res = client.post(
            "/api/transactions",
            json={
                "title": "Invalid Expense",
                "amount": 0,
                "type": "expense",
                "category_id": groceries_id,
                "date": "2026-12-09",
                "payment_method": "Card",
            },
        )
        assert bad_res.status_code == 422

        # Mismatched category type must fail
        mismatch_res = client.post(
            "/api/transactions",
            json={
                "title": "Wrong Category",
                "amount": 50,
                "type": "income",
                "category_id": groceries_id,
                "date": "2026-12-09",
                "payment_method": "Card",
            },
        )
        assert mismatch_res.status_code == 400

        # Create expense
        create_exp = client.post(
            "/api/transactions",
            json={
                "title": "Farmer Market",
                "amount": 100.0,
                "type": "expense",
                "category_id": groceries_id,
                "date": "2026-12-09",
                "payment_method": "Debit Card",
                "description": "Fresh produce",
            },
        )
        assert create_exp.status_code == 201
        tx_id = create_exp.json()["id"]

        # Create income via /api/income
        create_inc = client.post(
            "/api/income",
            json={
                "title": "Year-end Bonus",
                "amount": 500.0,
                "category_id": salary_id,
                "date": "2026-12-09",
                "payment_method": "Direct Deposit",
            },
        )
        assert create_inc.status_code == 201

        after_summary = client.get("/api/dashboard/summary?month=2026-12").json()
        assert after_summary["monthly_spending"] == round(before_summary["monthly_spending"] + 100.0, 2)
        assert after_summary["monthly_income"] == round(before_summary["monthly_income"] + 500.0, 2)
        assert after_summary["total_balance"] == round(before_summary["total_balance"] + 400.0, 2)

        # Edit expense amount from 100 -> 150
        upd = client.put(f"/api/transactions/{tx_id}", json={"amount": 150.0, "title": "Farmer Market Updated"})
        assert upd.status_code == 200
        assert upd.json()["amount"] == 150.0
        assert upd.json()["title"] == "Farmer Market Updated"

        # Filter & search
        filtered = client.get("/api/transactions?search=Updated&type=expense").json()
        assert filtered["total"] == 1
        assert filtered["items"][0]["id"] == tx_id

        # Delete expense
        del_res = client.delete(f"/api/transactions/{tx_id}")
        assert del_res.status_code == 204
        assert client.get(f"/api/transactions/{tx_id}").status_code == 404
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def test_budgets_alerts_and_reports(tmp_path):
    db_file = tmp_path / "test_budgets.db"
    client, engine = make_test_client(str(db_file))
    try:
        categories = client.get("/api/categories").json()
        subs_id = next(c["id"] for c in categories if c["name"] == "Subscriptions")

        # Create a Subscriptions budget of $35 (Dec 2026 already has $29.99 spent -> ~85.7% warning)
        b_res = client.post(
            "/api/budgets",
            json={"category_id": subs_id, "month": "2026-12", "amount_limit": 35.0},
        )
        assert b_res.status_code == 201
        budget = b_res.json()
        assert budget["status"] == "warning"
        assert budget["percentage_consumed"] >= 80.0

        # Duplicate budget for same category & month must return 409
        dup = client.post(
            "/api/budgets",
            json={"category_id": subs_id, "month": "2026-12", "amount_limit": 40.0},
        )
        assert dup.status_code == 409

        # Lower limit to $25 -> exceeded
        upd = client.put(f"/api/budgets/{budget['id']}", json={"amount_limit": 25.0})
        assert upd.status_code == 200
        assert upd.json()["status"] == "exceeded"
        assert upd.json()["remaining"] < 0

        # Reports endpoint
        rep = client.get("/api/reports?start_date=2026-07-01&end_date=2026-12-31")
        assert rep.status_code == 200
        rep_json = rep.json()
        assert rep_json["total_income"] > 0
        assert rep_json["total_expenses"] > 0
        assert len(rep_json["monthly_comparison"]) == 6
        assert len(rep_json["category_breakdown"]) > 0
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def test_sqlite_persistence_across_engine_restart(tmp_path):
    db_file = str(tmp_path / "persist.db")
    client1, engine1 = make_test_client(db_file)
    categories = client1.get("/api/categories").json()
    dining_id = next(c["id"] for c in categories if c["name"] == "Dining Out")
    created = client1.post(
        "/api/expenses",
        json={
            "title": "Persistence Check Cafe",
            "amount": 42.5,
            "category_id": dining_id,
            "date": "2026-12-09",
            "payment_method": "Apple Card",
        },
    )
    assert created.status_code == 201
    created_id = created.json()["id"]
    app.dependency_overrides.clear()
    engine1.dispose()

    # Re-open a brand new engine & session against the same SQLite file
    assert os.path.exists(db_file)
    client2, engine2 = make_test_client(db_file)
    try:
        fetched = client2.get(f"/api/transactions/{created_id}")
        assert fetched.status_code == 200
        assert fetched.json()["title"] == "Persistence Check Cafe"
    finally:
        app.dependency_overrides.clear()
        engine2.dispose()
