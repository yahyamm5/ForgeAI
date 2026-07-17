from django.urls import path
from .views import GenerateAppView

urlpatterns = [
    path('create/', GenerateAppView.as_view(), name='generate_app'),
]