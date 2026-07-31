# Generated manually for FinSight Phase 6.
import django.db.models.deletion
import django.utils.timezone
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('categories', '0002_seed_default_categories'),
        ('expenses', '0001_initial'),
    ]
    operations = [
        migrations.CreateModel(
            name='Bill',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=150)), ('amount', models.DecimalField(decimal_places=2, max_digits=12)),
                ('frequency', models.CharField(choices=[('weekly','Weekly'),('monthly','Monthly'),('quarterly','Quarterly'),('yearly','Yearly')], default='monthly', max_length=12)),
                ('due_date', models.DateField(help_text='Next scheduled payment date.')), ('reminder_days_before', models.PositiveSmallIntegerField(default=3)),
                ('autopay', models.BooleanField(default=False)), ('is_active', models.BooleanField(default=True)),
                ('payment_method', models.CharField(choices=[('cash','Cash'),('card','Card'),('UPI','UPI'),('bank_transfer','Bank Transfer'),('wallet','Wallet'),('other','Other')], default='UPI', max_length=20)),
                ('notes', models.TextField(blank=True, default='')), ('created_at', models.DateTimeField(auto_now_add=True)), ('updated_at', models.DateTimeField(auto_now=True)),
                ('category', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='bills', to='categories.category')),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='bills', to=settings.AUTH_USER_MODEL)),
            ], options={'ordering': ('due_date','title')},
        ),
        migrations.CreateModel(
            name='BillPayment',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('paid_date', models.DateField(default=django.utils.timezone.localdate)), ('amount', models.DecimalField(decimal_places=2, max_digits=12)), ('created_at', models.DateTimeField(auto_now_add=True)),
                ('bill', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='payments', to='bills.bill')),
                ('expense', models.OneToOneField(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='bill_payment', to='expenses.expense')),
            ], options={'ordering': ('-paid_date','-created_at')},
        ),
    ]
