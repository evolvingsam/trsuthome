from django.urls import path
from .views import OTPRequestView, OTPVerifyView, UserMeView

urlpatterns = [
    path('request-otp/', OTPRequestView.as_view(), name='request_otp'),
    path('verify-otp/', OTPVerifyView.as_view(), name='verify_otp'),
    path('me/', UserMeView.as_view(), name='user_me'),
]
