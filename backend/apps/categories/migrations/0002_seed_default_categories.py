"""
Data migration to seed default income and expense categories.
"""

from django.db import migrations


DEFAULT_EXPENSE_CATEGORIES = [
    {"name": "Food", "icon": "utensils", "color": "#ef4444"},
    {"name": "Travel", "icon": "plane", "color": "#3b82f6"},
    {"name": "Entertainment", "icon": "film", "color": "#8b5cf6"},
    {"name": "Shopping", "icon": "shopping-bag", "color": "#ec4899"},
    {"name": "Health", "icon": "activity", "color": "#10b981"},
    {"name": "Education", "icon": "book-open", "color": "#6366f1"},
    {"name": "Bills", "icon": "file-text", "color": "#f59e0b"},
    {"name": "EMI", "icon": "credit-card", "color": "#d97706"},
    {"name": "Rent", "icon": "home", "color": "#14b8a6"},
    {"name": "Fuel", "icon": "fuel", "color": "#f97316"},
    {"name": "Subscriptions", "icon": "tv", "color": "#a855f7"},
    {"name": "Others", "icon": "grid", "color": "#6b7280"},
]

DEFAULT_INCOME_CATEGORIES = [
    {"name": "Salary", "icon": "briefcase", "color": "#10b981"},
    {"name": "Freelancing", "icon": "laptop", "color": "#06b6d4"},
    {"name": "Business", "icon": "trending-up", "color": "#3b82f6"},
    {"name": "Gifts", "icon": "gift", "color": "#f43f5e"},
    {"name": "Investments", "icon": "pie-chart", "color": "#8b5cf6"},
    {"name": "Other", "icon": "plus-circle", "color": "#6b7280"},
]


def seed_default_categories(apps, schema_editor):
    Category = apps.get_model("categories", "Category")

    for cat in DEFAULT_EXPENSE_CATEGORIES:
        Category.objects.get_or_create(
            name=cat["name"],
            type="expense",
            defaults={
                "icon": cat["icon"],
                "color": cat["color"],
                "is_default": True,
                "user": None,
            },
        )

    for cat in DEFAULT_INCOME_CATEGORIES:
        Category.objects.get_or_create(
            name=cat["name"],
            type="income",
            defaults={
                "icon": cat["icon"],
                "color": cat["color"],
                "is_default": True,
                "user": None,
            },
        )


def remove_default_categories(apps, schema_editor):
    Category = apps.get_model("categories", "Category")
    Category.objects.filter(is_default=True).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("categories", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_default_categories, reverse_code=remove_default_categories),
    ]
