from django.contrib import admin
from .models import Bill, BillPayment

admin.site.register(Bill)
admin.site.register(BillPayment)
