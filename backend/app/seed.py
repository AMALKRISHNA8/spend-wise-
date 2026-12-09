from datetime import date
from sqlalchemy.orm import Session

from app.models import AppState, Budget, Category, Transaction

SEED_KEY = "initial_seed_v1"

DEFAULT_CATEGORIES = [
    ("Salary", "income", "#10b981"),
    ("Freelance", "income", "#14b8a6"),
    ("Investments", "income", "#06b6d4"),
    ("Housing", "expense", "#4f46e5"),
    ("Groceries", "expense", "#10b981"),
    ("Dining Out", "expense", "#f59e0b"),
    ("Transportation", "expense", "#0ea5e9"),
    ("Utilities", "expense", "#8b5cf6"),
    ("Entertainment", "expense", "#f43f5e"),
    ("Healthcare", "expense", "#ec4899"),
    ("Subscriptions", "expense", "#64748b"),
]


def seed_initial_data(db: Session) -> None:
    """Populate realistic starter categories, transactions, and budgets on first DB boot."""
    already_seeded = db.get(AppState, SEED_KEY)
    if already_seeded:
        return

    existing_categories = {cat.name: cat for cat in db.query(Category).all()}
    for name, cat_type, color in DEFAULT_CATEGORIES:
        if name not in existing_categories:
            category = Category(name=name, type=cat_type, color=color)
            db.add(category)
            db.flush()
            existing_categories[name] = category

    if db.query(Transaction).count() == 0:
        starter_transactions = [
            # Earlier 2026 months for meaningful 12-month reports & charts
            ("Acme Corp Payroll", 6200.00, "income", "Salary", date(2026, 7, 15), "Direct Deposit", "July payroll"),
            ("Apartment Rent", 1850.00, "expense", "Housing", date(2026, 7, 2), "Checking ••4821", "Monthly rent"),
            ("Summer Groceries & Supplies", 610.00, "expense", "Groceries", date(2026, 7, 18), "Chase Sapphire", "Monthly groceries"),
            ("City Transit & Fuel", 240.00, "expense", "Transportation", date(2026, 7, 22), "Apple Card", "Commute"),
            ("ConEdison Electric", 215.00, "expense", "Utilities", date(2026, 7, 25), "Checking ••4821", "Summer AC bill"),

            ("Acme Corp Payroll", 6200.00, "income", "Salary", date(2026, 8, 15), "Direct Deposit", "August payroll"),
            ("Design Sprint Consulting", 750.00, "income", "Freelance", date(2026, 8, 20), "Checking ••4821", "Client retainer"),
            ("Apartment Rent", 1850.00, "expense", "Housing", date(2026, 8, 2), "Checking ••4821", "Monthly rent"),
            ("Groceries & Produce", 590.00, "expense", "Groceries", date(2026, 8, 16), "Chase Sapphire", "Grocery runs"),
            ("Summer Concerts & Dining", 480.00, "expense", "Dining Out", date(2026, 8, 24), "Chase Sapphire", "Weekend dining"),

            ("Acme Corp Payroll", 6200.00, "income", "Salary", date(2026, 9, 15), "Direct Deposit", "September payroll"),
            ("Apartment Rent", 1850.00, "expense", "Housing", date(2026, 9, 2), "Checking ••4821", "Monthly rent"),
            ("Whole Foods Market", 520.00, "expense", "Groceries", date(2026, 9, 14), "Chase Sapphire", "Groceries"),
            ("Utilities & Fiber", 205.00, "expense", "Utilities", date(2026, 9, 20), "Checking ••4821", "Electric and internet"),
            ("Dental Checkup", 145.00, "expense", "Healthcare", date(2026, 9, 27), "HSA Debit", "Routine cleaning"),

            ("Acme Corp Payroll", 6200.00, "income", "Salary", date(2026, 10, 15), "Direct Deposit", "October payroll"),
            ("UI Audit Project", 450.00, "income", "Freelance", date(2026, 10, 21), "Checking ••4821", "Freelance invoice"),
            ("Apartment Rent", 1850.00, "expense", "Housing", date(2026, 10, 2), "Checking ••4821", "Monthly rent"),
            ("Trader Joe's & Whole Foods", 560.00, "expense", "Groceries", date(2026, 10, 17), "Chase Sapphire", "Groceries"),
            ("Autumn Dining & Coffee", 295.00, "expense", "Dining Out", date(2026, 10, 26), "Apple Card", "Restaurants"),

            ("Acme Corp Payroll", 6200.00, "income", "Salary", date(2026, 11, 15), "Direct Deposit", "November payroll"),
            ("Quarterly Dividend", 380.00, "income", "Investments", date(2026, 11, 19), "Brokerage", "Index ETF payout"),
            ("Apartment Rent", 1850.00, "expense", "Housing", date(2026, 11, 2), "Checking ••4821", "Monthly rent"),
            ("Metro Transit Pass", 132.00, "expense", "Transportation", date(2026, 11, 12), "Apple Card", "Monthly rail pass"),
            ("Thanksgiving Groceries", 620.00, "expense", "Groceries", date(2026, 11, 23), "Chase Sapphire", "Holiday groceries"),
            ("City Dental Care", 75.00, "expense", "Healthcare", date(2026, 11, 25), "HSA Debit", "Copay"),
            ("Streaming & Cloud Suite", 49.99, "expense", "Subscriptions", date(2026, 11, 28), "Apple Card", "Digital services"),

            # Current month (December 2026) detailed ledger
            ("Acme Corp Payroll (1/2)", 3100.00, "income", "Salary", date(2026, 12, 1), "Direct Deposit", "First December paycheck"),
            ("Northstar Design Studio", 650.00, "income", "Freelance", date(2026, 12, 2), "Checking ••4821", "Architecture consulting invoice"),
            ("Oakwood Properties", 1850.00, "expense", "Housing", date(2026, 12, 3), "Checking ••4821", "December apartment rent"),
            ("ConEdison Energy & Fiber", 210.40, "expense", "Utilities", date(2026, 12, 4), "Checking ••4821", "Electric, gas, and fiber internet"),
            ("Whole Foods Market", 242.65, "expense", "Groceries", date(2026, 12, 5), "Chase Sapphire", "Weekly produce & pantry"),
            ("Acme Corp Payroll (2/2)", 3100.00, "income", "Salary", date(2026, 12, 6), "Direct Deposit", "Second December paycheck"),
            ("Blue Bottle & Bistro", 148.50, "expense", "Dining Out", date(2026, 12, 6), "Chase Sapphire", "Team lunch and coffee"),
            ("Metro Transit & Rideshare", 215.00, "expense", "Transportation", date(2026, 12, 7), "Apple Card", "Monthly pass and airport rides"),
            ("Trader Joe's", 252.35, "expense", "Groceries", date(2026, 12, 7), "Chase Sapphire", "Mid-week groceries"),
            ("Cinema & Holiday Show", 218.00, "expense", "Entertainment", date(2026, 12, 8), "Chase Sapphire", "Concert tickets and cinema"),
            ("Osteria Mozza Dinner", 169.50, "expense", "Dining Out", date(2026, 12, 8), "Chase Sapphire", "Client celebration dinner"),
            ("Spotify & Cloud Suite", 29.99, "expense", "Subscriptions", date(2026, 12, 9), "Apple Card", "Monthly digital subscriptions"),
        ]

        for title, amount, tx_type, cat_name, tx_date, payment_method, description in starter_transactions:
            db.add(
                Transaction(
                    title=title,
                    amount=amount,
                    type=tx_type,
                    category_id=existing_categories[cat_name].id,
                    date=tx_date,
                    payment_method=payment_method,
                    description=description,
                )
            )

    if db.query(Budget).count() == 0:
        starter_budgets = [
            ("Housing", "2026-12", 1900.00),
            ("Groceries", "2026-12", 650.00),
            ("Dining Out", "2026-12", 350.00),
            ("Transportation", "2026-12", 300.00),
            ("Utilities", "2026-12", 260.00),
            ("Entertainment", "2026-12", 200.00),
        ]
        for cat_name, month, limit in starter_budgets:
            db.add(
                Budget(
                    category_id=existing_categories[cat_name].id,
                    month=month,
                    amount_limit=limit,
                )
            )

    db.add(AppState(key=SEED_KEY, value="done"))
    db.commit()
