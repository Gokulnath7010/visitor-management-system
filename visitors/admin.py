from django.contrib import admin
from .models import Visitor, VisitLog

admin.site.register(Visitor)
admin.site.register(VisitLog)