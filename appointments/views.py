from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.core.mail import send_mail
from django.core.files import File
from django.utils import timezone

from io import BytesIO
import qrcode

from visitors.models import Visitor
from employees.models import Employee
from qrpass.models import VisitorPass
from accounts.decorators import allowed_roles

from .models import Appointment
from .forms import AppointmentForm


@login_required
@allowed_roles(['VISITOR'])
def book_appointment(request):

    visitor = Visitor.objects.get(
        user=request.user
    )

    if request.method == "POST":

        form = AppointmentForm(request.POST)

        if form.is_valid():

            appointment = form.save(commit=False)

            appointment.visitor = visitor
            appointment.status = "PENDING"

            appointment.save()

            return redirect('my_appointments')

    else:

        form = AppointmentForm()

    return render(
        request,
        'appointments/book.html',
        {'form': form}
    )


@login_required
@allowed_roles(['VISITOR'])
def my_appointments(request):

    visitor = Visitor.objects.get(
        user=request.user
    )

    appointments = Appointment.objects.filter(
        visitor=visitor
    )

    return render(
        request,
        'appointments/list.html',
        {
            'appointments': appointments
        }
    )


@login_required
@allowed_roles(['EMPLOYEE'])
def employee_appointments(request):

    employee = Employee.objects.get(
        user=request.user
    )

    appointments = Appointment.objects.filter(
        employee=employee
    )

    return render(
        request,
        'appointments/employee_dashboard.html',
        {
            'appointments': appointments
        }
    )


@login_required
@allowed_roles(['EMPLOYEE'])
def approve_appointment(request, pk):

    appointment = Appointment.objects.get(id=pk)

    appointment.status = "APPROVED"
    appointment.save()

    # EMAIL NOTIFICATION

    send_mail(
        subject='Appointment Approved',
        message=f'''
Hello {appointment.visitor.user.username},

Your appointment has been approved.

Employee: {appointment.employee.user.username}

Date: {appointment.visit_date}

Time: {appointment.visit_time}
''',
        from_email='admin@vms.com',
        recipient_list=[
            appointment.visitor.user.email
        ],
        fail_silently=False,
    )

    # QR GENERATION

    qr_data = f"""
Appointment ID: {appointment.id}
Visitor: {appointment.visitor.user.username}
Employee: {appointment.employee.user.username}
Date: {appointment.visit_date}
Time: {appointment.visit_time}
"""

    qr = qrcode.make(qr_data)

    buffer = BytesIO()

    qr.save(buffer, format="PNG")

    visitor_pass, created = VisitorPass.objects.get_or_create(
        appointment=appointment,
        defaults={
            'expiry_time': timezone.now()
        }
    )

    if created:

        visitor_pass.qr_code.save(
            f"pass_{appointment.id}.png",
            File(buffer),
            save=True
        )

    return redirect(
        'employee_appointments'
    )


@login_required
@allowed_roles(['EMPLOYEE'])
def reject_appointment(request, pk):

    appointment = Appointment.objects.get(id=pk)

    appointment.status = "REJECTED"

    appointment.save()

    return redirect(
        'employee_appointments'
    )

@login_required
def cancel_appointment(request, pk):

    appointment = Appointment.objects.get(
        id=pk
    )

    appointment.status = "CANCELLED"

    appointment.save()

    return redirect(
        'my_appointments'
    )