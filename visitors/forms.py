from django import forms
from .models import Visitor

class VisitorProfileForm(forms.ModelForm):

    class Meta:
        model = Visitor

        fields = [
            'phone',
            'address',
            'id_proof'
        ]