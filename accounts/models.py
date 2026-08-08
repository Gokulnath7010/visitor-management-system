from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):

    ROLE_CHOICES = (
        ('ADMIN','Admin'),
        ('RECEPTIONIST','Receptionist'),
        ('EMPLOYEE','Employee'),
        ('VISITOR','Visitor'),
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES
    )