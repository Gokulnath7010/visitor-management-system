from django.db import models
from visitors.models import Visitor
from employees.models import Employee

class MeetingRoom(models.Model):

    room_name = models.CharField(max_length=100)

    capacity = models.IntegerField()

    is_available = models.BooleanField(default=True)

    def __str__(self):
        return self.room_name
    
    
class Appointment(models.Model):

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    visitor = models.ForeignKey(
        Visitor,
        on_delete=models.CASCADE
    )

    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE
    )

    meeting_room = models.ForeignKey(
        MeetingRoom,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    visit_date = models.DateField()
    visit_time = models.TimeField()

    purpose = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.visitor} - {self.employee}"
    
