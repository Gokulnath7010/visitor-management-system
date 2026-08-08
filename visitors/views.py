from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from qrpass.models import VisitorPass
from .models import VisitLog, Visitor
from .forms import VisitorProfileForm
from accounts.decorators import allowed_roles

@login_required
@allowed_roles(['VISITOR'])
def create_profile(request):

    visitor, created = Visitor.objects.get_or_create(
        user=request.user
    )

    if request.method == 'POST':

        form = VisitorProfileForm(
            request.POST,
            request.FILES,
            instance=visitor
        )

        if form.is_valid():

            form.save()

            return redirect('view_profile')

    else:

        form = VisitorProfileForm(
            instance=visitor
        )

    return render(
        request,
        'visitors/profile_form.html',
        {'form': form}
    )


@login_required
def view_profile(request):

    visitor = Visitor.objects.get(
        user=request.user
    )

    return render(
        request,
        'visitors/profile.html',
        {'visitor': visitor}
    )

from django.utils import timezone

@login_required
@allowed_roles(['RECEPTIONIST'])
def reception_dashboard(request):

    approved_passes = VisitorPass.objects.filter(
        is_used=False
    )

    return render(
        request,
        'visitors/reception_dashboard.html',
        {
            'approved_passes': approved_passes
        }
    )

@login_required
@allowed_roles(['RECEPTIONIST'])
def visit_logs(request):

    logs = VisitLog.objects.all()

    return render(
        request,
        'visitors/logs.html',
        {
            'logs': logs
        }
    )

@login_required
@allowed_roles(['RECEPTIONIST'])
def check_in(request, pass_id):

    pass_obj = VisitorPass.objects.get(
        id=pass_id
    )

    VisitLog.objects.create(
        visitor=pass_obj.appointment.visitor,
        check_in=timezone.now()
    )

    pass_obj.is_used = True
    pass_obj.save()

    return redirect(
        'reception_dashboard'
    )

from datetime import timedelta

@login_required
@allowed_roles(['RECEPTIONIST'])
def check_out(request, log_id):

    log = VisitLog.objects.get(
        id=log_id
    )

    log.check_out = timezone.now()

    log.duration = (
        log.check_out -
        log.check_in
    )

    log.save()

    return redirect(
        'visit_logs'
    )