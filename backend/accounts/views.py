from django.shortcuts import render, redirect
from django.contrib.auth import login, logout
from .forms import VisitorRegistrationForm
from .models import User


def register(request):

    if request.method == 'POST':

        form = VisitorRegistrationForm(request.POST)

        if form.is_valid():

            user = form.save(commit=False)
            user.role = 'VISITOR'
            user.save()

            login(request, user)

            return redirect('dashboard')
        else:
            print(form.errors)

    else:
        form = VisitorRegistrationForm()

    return render(
        request,
        'accounts/register.html',
        {'form': form}
    )

def logout_view(request):

    logout(request)

    return redirect('login')

from django.contrib.auth.decorators import login_required

@login_required
def profile(request):
    return render(
        request,
        'accounts/profile.html'
    )

from django.shortcuts import redirect
from django.contrib.auth.decorators import login_required

from django.shortcuts import redirect


@login_required
def dashboard(request):

    if request.user.role == "VISITOR":
        return redirect('view_profile')

    elif request.user.role == "EMPLOYEE":
        return redirect('employee_appointments')

    elif request.user.role == "RECEPTIONIST":
        return redirect('reception_dashboard')

    return render(
        request,
        'accounts/dashboard.html'
    )