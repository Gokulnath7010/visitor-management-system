from django.urls import path
from . import views

urlpatterns = [

    path(
        'report/pdf/',
        views.visitor_report_pdf,
        name='visitor_report_pdf'
    ),

    path(
        'report/excel/',
        views.visitor_report_excel,
        name='visitor_report_excel'
    ),

    path(
        'analytics/',
        views.analytics_dashboard,
        name='analytics_dashboard'
    ),

]