from django import forms
from .models import Lead

class LeadForm(forms.ModelForm):
    name = forms.CharField(
        widget=forms.TextInput(attrs={'placeholder': 'Enter full name'})
    )
    phone = forms.CharField(
        widget=forms.TextInput(attrs={'placeholder': 'Enter phone number'})
    )

    class Meta:
        model = Lead
        fields = ['name', 'phone']