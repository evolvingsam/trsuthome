import os
from django.conf import settings
from django.core.files.storage import default_storage
from django.apps import apps
from rest_framework import views, permissions, status
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from .models import VerificationAttempt
from .serializers import VerificationAttemptSerializer, VerificationUploadSerializer
from .tasks import process_verification_document

class VerificationUploadView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        serializer = VerificationUploadSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        property_id = serializer.validated_data['property']
        uploaded_file = serializer.validated_data['file']
        
        Property = apps.get_model('properties', 'Property')
        try:
            prop = Property.objects.get(id=property_id)
        except (Property.DoesNotExist, ValueError):
            return Response({"error": "Invalid property ID"}, status=status.HTTP_404_NOT_FOUND)
            
        # Create attempt
        attempt = VerificationAttempt.objects.create(
            user=request.user,
            property=prop,
            status='pending'
        )
        
        # Save file to a temporary location inside media root
        temp_dir = os.path.join(settings.MEDIA_ROOT, 'temp_verification')
        os.makedirs(temp_dir, exist_ok=True)
        
        # Keep extension
        ext = os.path.splitext(uploaded_file.name)[1]
        file_name = f"{attempt.id}{ext}"
        file_path = os.path.join(temp_dir, file_name)
        
        # Write file chunk by chunk
        with open(file_path, 'wb+') as destination:
            for chunk in uploaded_file.chunks():
                destination.write(chunk)
                
        # Trigger celery task
        process_verification_document.delay(str(attempt.id), file_path)
        
        response_serializer = VerificationAttemptSerializer(attempt)
        return Response(response_serializer.data, status=status.HTTP_202_ACCEPTED)

class VerificationAttemptDetailView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk, *args, **kwargs):
        try:
            attempt = VerificationAttempt.objects.get(id=pk, user=request.user)
        except VerificationAttempt.DoesNotExist:
            return Response({"error": "Verification attempt not found"}, status=status.HTTP_404_NOT_FOUND)
            
        serializer = VerificationAttemptSerializer(attempt)
        return Response(serializer.data, status=status.HTTP_200_OK)
