from django.urls import path
from . import views

urlpatterns = [

    path(
        'my-pass/',
        views.my_pass,
        name='my_pass'
    ),
]