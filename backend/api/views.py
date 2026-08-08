from django.contrib.auth import authenticate
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.core.files import File
from django.http import HttpResponse
from django.utils import timezone
from django.db.models import Count
from io import BytesIO
import qrcode

from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from visitors.models import Visitor, VisitLog
from employees.models import Employee
from appointments.models import Appointment, MeetingRoom
from qrpass.models import VisitorPass
from reports.views import visitor_report_pdf, visitor_report_excel


def user_data(user):
    return {"id": user.id, "username": user.username, "email": user.email, "role": user.role}

def tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"refresh": str(refresh), "access": str(refresh.access_token)}

@api_view(["POST"])
@permission_classes([AllowAny])
def register_api(request):
    username = request.data.get("username", "").strip()
    email = request.data.get("email", "").strip()
    password = request.data.get("password", "")
    password2 = request.data.get("password2", "")

    if not username or not email or not password:
        return Response({"detail": "Username, email and password are required."}, status=400)
    if password != password2:
        return Response({"detail": "Passwords do not match."}, status=400)
    if User.objects.filter(username=username).exists():
        return Response({"username": ["Username already exists."]}, status=400)
    if User.objects.filter(email=email).exists():
        return Response({"email": ["Email already exists."]}, status=400)

    user = User.objects.create(
        username=username,
        email=email,
        password=make_password(password),
        role="VISITOR",
    )
    Visitor.objects.get_or_create(user=user)
    return Response({"user": user_data(user), **tokens_for(user)}, status=201)

@api_view(["POST"])
@permission_classes([AllowAny])
def login_api(request):
    user = authenticate(username=request.data.get("username"), password=request.data.get("password"))
    if not user:
        return Response({"detail": "Invalid username or password."}, status=401)
    return Response({"user": user_data(user), **tokens_for(user)})

@api_view(["GET"])
def me_api(request):
    return Response(user_data(request.user))

@api_view(["GET"])
def dashboard_api(request):
    return Response({
        "total_visitors": Visitor.objects.count(),
        "total_employees": Employee.objects.count(),
        "total_appointments": Appointment.objects.count(),
        "approved_appointments": Appointment.objects.filter(status="APPROVED").count(),
        "rejected_appointments": Appointment.objects.filter(status="REJECTED").count(),
        "total_visits": VisitLog.objects.count(),
    })

@api_view(["GET"])
def employees_api(request):
    return Response([
        {"id": e.id, "username": e.user.username, "email": e.user.email,
         "department": e.department, "designation": e.designation}
        for e in Employee.objects.select_related("user").all()
    ])

@api_view(["GET"])
def meeting_rooms_api(request):
    return Response([
        {"id": r.id, "room_name": r.room_name, "capacity": r.capacity, "is_available": r.is_available}
        for r in MeetingRoom.objects.all()
    ])

@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def profile_api(request):
    visitor, _ = Visitor.objects.get_or_create(user=request.user)
    if request.method == "PUT":
        visitor.phone = request.data.get("phone", visitor.phone)
        visitor.address = request.data.get("address", visitor.address)
        if request.FILES.get("id_proof"):
            visitor.id_proof = request.FILES["id_proof"]
        visitor.save()

    return Response({
        "username": request.user.username,
        "email": request.user.email,
        "phone": visitor.phone,
        "address": visitor.address,
        "id_proof_url": request.build_absolute_uri(visitor.id_proof.url) if visitor.id_proof else None,
    })

def appointment_data(a):
    return {
        "id": a.id,
        "visitor_name": a.visitor.user.username,
        "employee_name": a.employee.user.username,
        "employee_id": a.employee.id,
        "meeting_room": a.meeting_room.room_name if a.meeting_room else None,
        "visit_date": str(a.visit_date),
        "visit_time": str(a.visit_time),
        "purpose": a.purpose,
        "status": a.status,
        "created_at": a.created_at.isoformat(),
    }

@api_view(["GET", "POST"])
def appointments_api(request):
    visitor = Visitor.objects.get_or_create(user=request.user)[0]
    if request.method == "GET":
        return Response([appointment_data(a) for a in Appointment.objects.filter(visitor=visitor).select_related("employee__user", "meeting_room")])
    a = Appointment.objects.create(
        visitor=visitor,
        employee_id=request.data.get("employee"),
        meeting_room_id=request.data.get("meeting_room") or None,
        visit_date=request.data.get("visit_date"),
        visit_time=request.data.get("visit_time"),
        purpose=request.data.get("purpose", ""),
        status="PENDING",
    )
    return Response(appointment_data(a), status=201)

@api_view(["POST"])
def cancel_appointment_api(request, pk):
    a = Appointment.objects.get(id=pk, visitor__user=request.user)
    if a.status != "PENDING":
        return Response({"detail": "Only pending appointments can be cancelled."}, status=400)
    a.status = "CANCELLED"
    a.save(update_fields=["status"])
    return Response(appointment_data(a))

@api_view(["GET"])
def employee_appointments_api(request):
    employee = Employee.objects.get(user=request.user)
    qs = Appointment.objects.filter(employee=employee).select_related("visitor__user", "employee__user", "meeting_room")
    return Response([appointment_data(a) for a in qs])

def make_pass(a):
    qr_data = f"Appointment ID: {a.id}\nVisitor: {a.visitor.user.username}\nEmployee: {a.employee.user.username}\nDate: {a.visit_date}\nTime: {a.visit_time}"
    qr = qrcode.make(qr_data)
    buffer = BytesIO()
    qr.save(buffer, format="PNG")
    pass_obj, created = VisitorPass.objects.get_or_create(
        appointment=a,
        defaults={"expiry_time": timezone.now()},
    )
    if created:
        buffer.seek(0)
        pass_obj.qr_code.save(f"pass_{a.id}.png", File(buffer), save=True)
    return pass_obj

@api_view(["POST"])
def approve_appointment_api(request, pk):
    employee = Employee.objects.get(user=request.user)
    a = Appointment.objects.get(id=pk, employee=employee)
    a.status = "APPROVED"
    a.save(update_fields=["status"])
    make_pass(a)
    if a.visitor.user.email:
        send_mail(
            "Appointment Approved",
            f"Your appointment with {a.employee.user.username} on {a.visit_date} at {a.visit_time} has been approved.",
            "admin@vms.com",
            [a.visitor.user.email],
            fail_silently=True,
        )
    return Response(appointment_data(a))

@api_view(["POST"])
def reject_appointment_api(request, pk):
    employee = Employee.objects.get(user=request.user)
    a = Appointment.objects.get(id=pk, employee=employee)
    a.status = "REJECTED"
    a.save(update_fields=["status"])
    return Response(appointment_data(a))

@api_view(["GET"])
def my_pass_api(request):
    visitor = Visitor.objects.get(user=request.user)
    p = VisitorPass.objects.filter(appointment__visitor=visitor).select_related("appointment").last()
    if not p:
        return Response(None)
    return Response({
        "id": p.id, "appointment_id": p.appointment_id,
        "qr_code_url": request.build_absolute_uri(p.qr_code.url) if p.qr_code else None,
        "is_used": p.is_used, "expiry_time": p.expiry_time,
        "visit_date": str(p.appointment.visit_date),
        "visit_time": str(p.appointment.visit_time),
    })

@api_view(["GET"])
def reception_passes_api(request):
    qs = VisitorPass.objects.filter(is_used=False).select_related("appointment__visitor__user", "appointment__employee__user")
    return Response([{
        "id": p.id, "appointment_id": p.appointment_id,
        "visitor_name": p.appointment.visitor.user.username,
        "employee_name": p.appointment.employee.user.username,
        "visit_date": str(p.appointment.visit_date),
        "visit_time": str(p.appointment.visit_time),
    } for p in qs])

@api_view(["POST"])
def check_in_api(request, pass_id):
    p = VisitorPass.objects.get(id=pass_id, is_used=False)
    VisitLog.objects.create(visitor=p.appointment.visitor, check_in=timezone.now())
    p.is_used = True
    p.save(update_fields=["is_used"])
    return Response({"detail": "Visitor checked in."})

@api_view(["GET"])
def visit_logs_api(request):
    logs = VisitLog.objects.select_related("visitor__user").order_by("-check_in")
    return Response([{
        "id": l.id, "visitor_name": l.visitor.user.username,
        "check_in": l.check_in.isoformat() if l.check_in else None,
        "check_out": l.check_out.isoformat() if l.check_out else None,
        "duration": str(l.duration) if l.duration else None,
    } for l in logs])

@api_view(["POST"])
def check_out_api(request, log_id):
    log = VisitLog.objects.get(id=log_id)
    if log.check_out:
        return Response({"detail": "Already checked out."}, status=400)
    log.check_out = timezone.now()
    log.duration = log.check_out - log.check_in if log.check_in else None
    log.save(update_fields=["check_out", "duration"])
    return Response({"detail": "Visitor checked out."})

@api_view(["GET"])
def analytics_api(request):
    return Response({
        "total_visitors": Visitor.objects.count(),
        "total_employees": Employee.objects.count(),
        "total_appointments": Appointment.objects.count(),
        "approved_appointments": Appointment.objects.filter(
            status="APPROVED"
        ).count(),
        "rejected_appointments": Appointment.objects.filter(
            status="REJECTED"
        ).count(),
        "total_visits": VisitLog.objects.count(),
    })

@api_view(["GET"])
def report_pdf_api(request):
    from reports.views import visitor_report_pdf
    return visitor_report_pdf(request)

@api_view(["GET"])
def report_excel_api(request):
    from reports.views import visitor_report_excel
    return visitor_report_excel(request)