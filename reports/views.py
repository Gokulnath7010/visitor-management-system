from django.http import HttpResponse
from reportlab.pdfgen import canvas
from openpyxl import Workbook
from visitors.models import VisitLog

from django.shortcuts import render

from visitors.models import Visitor, VisitLog
from employees.models import Employee
from appointments.models import Appointment

def visitor_report_pdf(request):

    response = HttpResponse(
        content_type='application/pdf'
    )

    response[
        'Content-Disposition'
    ] = 'attachment; filename="visitor_report.pdf"'

    p = canvas.Canvas(response)

    p.drawString(
        100,
        800,
        "Visitor Report"
    )

    logs = VisitLog.objects.all()

    y = 760

    for log in logs:

        p.drawString(
            100,
            y,
            f"{log.visitor.user.username}"
        )

        y -= 20

    p.save()

    return response

def visitor_report_excel(request):

    workbook = Workbook()

    sheet = workbook.active

    sheet.title = "Visitor Report"

    sheet.append([
        "Visitor",
        "Check In",
        "Check Out",
        "Duration"
    ])

    logs = VisitLog.objects.all()

    for log in logs:

        sheet.append([
            log.visitor.user.username,
            str(log.check_in),
            str(log.check_out),
            str(log.duration)
        ])

    response = HttpResponse(
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )

    response[
        'Content-Disposition'
    ] = 'attachment; filename=visitor_report.xlsx'

    workbook.save(response)

    return response

def analytics_dashboard(request):

    total_visitors = Visitor.objects.count()

    total_employees = Employee.objects.count()

    total_appointments = Appointment.objects.count()

    approved_appointments = Appointment.objects.filter(
        status="APPROVED"
    ).count()

    rejected_appointments = Appointment.objects.filter(
        status="REJECTED"
    ).count()

    total_visits = VisitLog.objects.count()

    context = {

        "total_visitors": total_visitors,

        "total_employees": total_employees,

        "total_appointments": total_appointments,

        "approved_appointments": approved_appointments,

        "rejected_appointments": rejected_appointments,

        "total_visits": total_visits,
    }

    return render(
        request,
        "reports/dashboard.html",
        context
    )