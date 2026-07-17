from django.urls import path
from .views import ContainerizeAppView

urlpatterns = [
    path('build/', ContainerizeAppView.as_view(), name='containerize_app'),
]