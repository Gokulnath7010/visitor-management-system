from django.db import models
from appointments.models import Appointment

class VisitorPass(models.Model):

    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.CASCADE
    )

    qr_code = models.ImageField(
        upload_to='qrcodes/'
    )

    expiry_time = models.DateTimeField()

    is_used = models.BooleanField(
        default=False
    )

    def __str__(self):
        return f"Pass {self.appointment.id}"