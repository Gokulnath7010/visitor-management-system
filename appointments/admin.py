from django.contrib import admin
from .models import Appointment, MeetingRoom

admin.site.register(Appointment)
admin.site.register(MeetingRoom)