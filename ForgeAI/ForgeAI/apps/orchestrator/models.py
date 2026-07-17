from django.db import models

class GeneratedApp(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('BUILDING', 'Building'),
        ('RUNNING', 'Running'),
        ('FAILED', 'Failed'),
    ]
    app_name = models.CharField(max_length=100)
    language_stack = models.CharField(max_length=50, default='Python/Flask')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.app_name} ({self.status})"
    
