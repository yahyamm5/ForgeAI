from django.urls import path
from .views import AnalyzePromptView

urlpatterns = [
    path('analyze/', AnalyzePromptView.as_view(), name='analyze_prompt'),
]