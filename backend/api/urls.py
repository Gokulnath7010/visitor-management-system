from django.urls import path
from . import views

urlpatterns = [
    path("auth/register/", views.register_api),
    path("auth/login/", views.login_api),
    path("auth/me/", views.me_api),

    path("dashboard/", views.dashboard_api),
    path("employees/", views.employees_api),
    path("meeting-rooms/", views.meeting_rooms_api),

    path("profile/", views.profile_api),

    path("appointments/", views.appointments_api),
    path("appointments/<int:pk>/cancel/", views.cancel_appointment_api),
    path("appointments/<int:pk>/approve/", views.approve_appointment_api),
    path("appointments/<int:pk>/reject/", views.reject_appointment_api),
    path("employee/appointments/", views.employee_appointments_api),

    path("my-pass/", views.my_pass_api),
    path("reception/passes/", views.reception_passes_api),
    path("reception/check-in/<int:pass_id>/", views.check_in_api),

    path("visit-logs/", views.visit_logs_api),
    path("reception/check-out/<int:log_id>/", views.check_out_api),

    path("analytics/", views.analytics_api),
    path("reports/pdf/", views.visitor_report_pdf, name="visitor_report_pdf"),
    path("reports/excel/", views.visitor_report_excel, name="visitor_report_excel"),

]