from django.urls import path
from . import views

urlpatterns = [

    path(
        'profile/create/',
        views.create_profile,
        name='create_profile'
    ),

    path(
        'profile/',
        views.view_profile,
        name='view_profile'
    ),

    path(
        'reception/',
        views.reception_dashboard,
        name='reception_dashboard'
    ),

    path(
        'check-in/<int:pass_id>/',
        views.check_in,
        name='check_in'
    ),

    path(
        'check-out/<int:log_id>/',
        views.check_out,
        name='check_out'
    ),

    path(
        'visit-logs/',
        views.visit_logs,
        name='visit_logs'
    ),
]