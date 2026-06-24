from django.db import models
from accounts.models import User

class Visitor(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE
    )

    phone = models.CharField(max_length=15)

    address = models.TextField()

    id_proof = models.ImageField(
        upload_to='idproofs/'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.user.username
    
from django.db import models

class VisitLog(models.Model):

    visitor = models.ForeignKey(
        Visitor,
        on_delete=models.CASCADE
    )

    check_in = models.DateTimeField(
        null=True,
        blank=True
    )

    check_out = models.DateTimeField(
        null=True,
        blank=True
    )

    duration = models.DurationField(
        null=True,
        blank=True
    )

    def __str__(self):
        return self.visitor.user.username