from django.shortcuts import redirect
from functools import wraps


def allowed_roles(roles=[]):

    def decorator(view_func):

        @wraps(view_func)
        def wrapper(request, *args, **kwargs):

            if request.user.is_authenticated:

                if request.user.role in roles:

                    return view_func(
                        request,
                        *args,
                        **kwargs
                    )

            return redirect('dashboard')

        return wrapper

    return decorator