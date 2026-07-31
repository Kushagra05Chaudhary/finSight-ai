"""
FinSight AI — Investment & Net Worth Tests (Phase 7)
"""

import datetime
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.income.models import Income
from apps.expenses.models import Expense
from apps.goals.models import SavingsGoal
from apps.bills.models import Bill
from apps.categories.models import Category
from .models import Investment, PortfolioSnapshot

User = get_user_model()


def _make_user(email="user@example.com", password="TestPassword123!"):
    return User.objects.create_user(email=email, password=password, full_name="User")


def _api_client(user):
    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return client


def _make_investment(user, **kwargs):
    defaults = {
        "name": "Tata Motors",
        "asset_type": Investment.AssetType.STOCK,
        "symbol": "TATAMOTORS",
        "quantity": Decimal("10"),
        "purchase_price": Decimal("500.00"),
        "invested_amount": Decimal("5000.00"),
        "current_value": Decimal("6500.00"),
        "purchase_date": datetime.date.today() - datetime.timedelta(days=30),
    }
    defaults.update(kwargs)
    return Investment.objects.create(user=user, **defaults)


class InvestmentModelTests(TestCase):
    def setUp(self):
        self.user = _make_user()

    def test_profit_loss_calculation(self):
        inv = _make_investment(self.user, invested_amount=Decimal("10000.00"), current_value=Decimal("12500.00"))
        self.assertEqual(inv.profit_loss, Decimal("2500.00"))

    def test_return_percentage_calculation(self):
        inv = _make_investment(self.user, invested_amount=Decimal("10000.00"), current_value=Decimal("15000.00"))
        self.assertEqual(inv.return_percentage, 50.0)

    def test_negative_profit_loss(self):
        inv = _make_investment(self.user, invested_amount=Decimal("10000.00"), current_value=Decimal("8000.00"))
        self.assertEqual(inv.profit_loss, Decimal("-2000.00"))
        self.assertEqual(inv.return_percentage, -20.0)


class InvestmentAPITests(TestCase):
    def setUp(self):
        self.user = _make_user()
        self.client = _api_client(self.user)

    def test_create_investment(self):
        payload = {
            "name": "HDFC Index Fund",
            "asset_type": "mutual_fund",
            "symbol": "HDFCNIFTY",
            "invested_amount": "25000.00",
            "current_value": "30000.00",
            "purchase_date": str(datetime.date.today()),
        }
        res = self.client.post("/api/investments/", payload, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["name"], "HDFC Index Fund")
        self.assertEqual(res.data["profit_loss"], 5000.0)
        self.assertEqual(res.data["return_percentage"], 20.0)

        # Snapshot automatically created
        self.assertTrue(PortfolioSnapshot.objects.filter(user=self.user).exists())

    def test_create_investment_validation(self):
        # Invalid invested_amount (0)
        res = self.client.post("/api/investments/", {
            "name": "Bad Inv",
            "asset_type": "stock",
            "invested_amount": "0.00",
            "current_value": "100.00",
            "purchase_date": str(datetime.date.today()),
        }, format="json")
        self.assertEqual(res.status_code, 400)

        # Invalid current_value (negative)
        res = self.client.post("/api/investments/", {
            "name": "Bad Inv 2",
            "asset_type": "stock",
            "invested_amount": "100.00",
            "current_value": "-50.00",
            "purchase_date": str(datetime.date.today()),
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_list_investments_filter_search_sort(self):
        _make_investment(self.user, name="Apple Inc", symbol="AAPL", asset_type="stock", invested_amount=Decimal("1000"), current_value=Decimal("1500"))
        _make_investment(self.user, name="Gold ETF", symbol="GOLD", asset_type="gold", invested_amount=Decimal("2000"), current_value=Decimal("2200"))

        # Filter
        res = self.client.get("/api/investments/?asset_type=gold")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["name"], "Gold ETF")

        # Search
        res = self.client.get("/api/investments/?search=AAPL")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)

        # Sorting by profit_loss
        res = self.client.get("/api/investments/?ordering=-profit_loss")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["results"][0]["name"], "Apple Inc")

    def test_update_and_delete_investment(self):
        inv = _make_investment(self.user)
        # Patch
        res = self.client.patch(f"/api/investments/{inv.id}/", {"current_value": "7000.00"}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["current_value"], "7000.00")

        # Delete
        res = self.client.delete(f"/api/investments/{inv.id}/")
        self.assertEqual(res.status_code, 204)
        self.assertFalse(Investment.objects.filter(pk=inv.id).exists())

    def test_user_ownership_isolation(self):
        other_user = _make_user("other@example.com")
        other_client = _api_client(other_user)
        inv = _make_investment(self.user)

        res = other_client.get(f"/api/investments/{inv.id}/")
        self.assertEqual(res.status_code, 404)

        res = other_client.patch(f"/api/investments/{inv.id}/", {"current_value": "9999.00"}, format="json")
        self.assertEqual(res.status_code, 404)

        res = other_client.delete(f"/api/investments/{inv.id}/")
        self.assertEqual(res.status_code, 404)


class PortfolioAnalyticsAndNetWorthAPITests(TestCase):
    def setUp(self):
        self.user = _make_user()
        self.client = _api_client(self.user)
        self.category = Category.objects.create(name="Bills", type="expense")

    def test_investment_summary_and_allocation(self):
        _make_investment(self.user, asset_type="stock", invested_amount=Decimal("10000"), current_value=Decimal("15000"))
        _make_investment(self.user, asset_type="ppf", invested_amount=Decimal("5000"), current_value=Decimal("5000"))

        # Summary
        res = self.client.get("/api/investments/summary/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["total_invested_amount"], 15000.0)
        self.assertEqual(res.data["total_current_value"], 20000.0)
        self.assertEqual(res.data["total_profit_loss"], 5000.0)
        self.assertEqual(res.data["total_return_percentage"], 33.33)

        # Allocation
        res = self.client.get("/api/investments/allocation/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 2)
        # Stock current value 15000 / 20000 = 75%
        stock_alloc = next(a for a in res.data if a["asset_type"] == "stock")
        self.assertEqual(stock_alloc["allocation_percentage"], 75.0)

    def test_net_worth_calculation(self):
        # 1. Income = 100,000, Expense = 40,000 => Cash = 60,000
        Income.objects.create(user=self.user, source="Salary", category=self.category, amount=Decimal("100000.00"), date=datetime.date.today())
        Expense.objects.create(user=self.user, title="Rent", category=self.category, amount=Decimal("40000.00"), date=datetime.date.today())

        # 2. Active Savings Goal current = 15,000
        SavingsGoal.objects.create(
            user=self.user,
            title="Emergency",
            target_amount=Decimal("50000.00"),
            current_amount=Decimal("15000.00"),
            deadline=datetime.date.today() + datetime.timedelta(days=100),
        )

        # 3. Investment current value = 25,000
        _make_investment(self.user, invested_amount=Decimal("20000"), current_value=Decimal("25000"))

        # 4. Liability from active bill = 5,000
        Bill.objects.create(
            user=self.user,
            title="Loan EMI",
            category=self.category,
            amount=Decimal("5000.00"),
            due_date=datetime.date.today(),
            is_active=True,
        )

        # Expected Net Worth: 60,000 (Cash) + 15,000 (Savings) + 25,000 (Investments) - 5,000 (Liabilities) = 95,000
        res = self.client.get("/api/net-worth/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["cash_balance"], 60000.0)
        self.assertEqual(res.data["savings_goals_balance"], 15000.0)
        self.assertEqual(res.data["investment_value"], 25000.0)
        self.assertEqual(res.data["liabilities"], 5000.0)
        self.assertEqual(res.data["net_worth"], 95000.0)

    def test_dashboard_summary_includes_phase7(self):
        _make_investment(self.user, invested_amount=Decimal("10000"), current_value=Decimal("12000"))
        res = self.client.get("/api/dashboard/summary/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("investment_summary", res.data)
        self.assertIn("net_worth_amount", res.data)
        self.assertIn("investment_allocation_preview", res.data)
        self.assertIn("portfolio_growth_preview", res.data)
        self.assertEqual(res.data["investment_summary"]["total_current_value"], 12000.0)
