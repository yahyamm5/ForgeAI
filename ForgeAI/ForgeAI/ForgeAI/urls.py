from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    
    path('api/gatekeeper/', include('apps.gatekeeper.urls')),
    path('api/generator/', include('apps.generator.urls')),
    path('api/dockerizer/', include('apps.dockerizer.urls')),
    path('api/orchestrator/', include('apps.orchestrator.urls')),
]