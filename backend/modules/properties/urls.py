from django.urls import path
from .views import PropertyCreateView, PropertyDetailView

urlpatterns = [
    path('', PropertyCreateView.as_view(), name='property_create'),
    path('<uuid:pk>/', PropertyDetailView.as_view(), name='property_detail'),
]
