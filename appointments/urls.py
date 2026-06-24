from django.urls import path
from . import views

urlpatterns = [

    path(
        'appointments/book/',
        views.book_appointment,
        name='book_appointment'
    ),

    path(
        'appointments/',
        views.my_appointments,
        name='my_appointments'
    ),

    path(
        'employee/appointments/',
        views.employee_appointments,
        name='employee_appointments'
    ),

    path(
        'appointment/<int:pk>/approve/',
        views.approve_appointment,
        name='approve_appointment'
    ),

    path(
        'appointment/<int:pk>/reject/',
        views.reject_appointment,
        name='reject_appointment'
    ),

    path(
        'appointment/<int:pk>/cancel/',
        views.cancel_appointment,
        name='cancel_appointment'
    ),
]