from django.urls import path
from .views import VerificationUploadView, VerificationAttemptDetailView

urlpatterns = [
    path('upload/', VerificationUploadView.as_view(), name='verification_upload'),
    path('<uuid:pk>/', VerificationAttemptDetailView.as_view(), name='verification_detail'),
]
