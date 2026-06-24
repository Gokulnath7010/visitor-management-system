from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from visitors.models import Visitor
from accounts.decorators import allowed_roles
from .models import VisitorPass


@login_required
@allowed_roles(['VISITOR'])
def my_pass(request):

    visitor = Visitor.objects.get(
        user=request.user
    )

    pass_obj = VisitorPass.objects.filter(
        appointment__visitor=visitor
    ).last()

    return render(
        request,
        'qrpass/pass.html',
        {
            'pass_obj': pass_obj
        }
    )