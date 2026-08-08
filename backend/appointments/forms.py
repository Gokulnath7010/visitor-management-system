from django import forms
from .models import Appointment


class AppointmentForm(forms.ModelForm):

    class Meta:
        model = Appointment

        fields = [
            'employee',
            'meeting_room',
            'visit_date',
            'visit_time',
            'purpose'
        ]