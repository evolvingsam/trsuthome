from django.urls import path
from .views import ManagerListView, ManagerDetailView

urlpatterns = [
    path('', ManagerListView.as_view(), name='manager_list'),
    path('<uuid:pk>/', ManagerDetailView.as_view(), name='manager_detail'),
]
