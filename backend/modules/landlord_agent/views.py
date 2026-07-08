from rest_framework import generics, permissions
from .models import Manager
from .serializers import ManagerSerializer

class ManagerListView(generics.ListCreateAPIView):
    queryset = Manager.objects.all().order_by('-created_at')
    serializer_class = ManagerSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        search_query = self.request.query_params.get('search')
        if search_query:
            queryset = queryset.filter(display_name__icontains=search_query)
        return queryset

class ManagerDetailView(generics.RetrieveAPIView):
    queryset = Manager.objects.all()
    serializer_class = ManagerSerializer
    permission_classes = [permissions.AllowAny]
