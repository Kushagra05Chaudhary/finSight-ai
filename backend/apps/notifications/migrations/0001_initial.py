import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models

class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL), ('bills', '0001_initial')]
    operations = [migrations.CreateModel(name='Notification', fields=[
        ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
        ('title', models.CharField(max_length=180)), ('message', models.TextField()), ('due_date', models.DateField()), ('is_read', models.BooleanField(default=False)), ('created_at', models.DateTimeField(auto_now_add=True)),
        ('bill', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='notifications', to='bills.bill')),
        ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='notifications', to=settings.AUTH_USER_MODEL)),
    ], options={'ordering': ('-created_at',)}), migrations.AddConstraint(model_name='notification', constraint=models.UniqueConstraint(fields=('user','bill','due_date'), name='unique_bill_due_notification'))]
