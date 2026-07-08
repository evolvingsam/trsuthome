from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.apps import apps
from django.db import IntegrityError

from .models import Review
from .serializers import ReviewSerializer
from modules.trust_safety.services import check_review_anomaly, log_moderation_event
from modules.properties.services import recompute_property_score
from modules.landlord_agent.services import recompute_manager_score

class ReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        Property = apps.get_model('properties', 'Property')
        property_id = request.data.get('property')

        if not property_id:
            return Response({"error": "property ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            prop = Property.objects.get(id=property_id)
        except (Property.DoesNotExist, ValueError):
            return Response({"error": "Invalid property ID"}, status=status.HTTP_404_NOT_FOUND)

        # Enforce unique check at view layer as well
        if Review.objects.filter(property=prop, reviewer_user=request.user).exists():
            return Response(
                {"error": "You have already submitted a review for this property."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check for anomaly/velocity spikes BEFORE creating the new review
        is_anomalous = check_review_anomaly(property_id)

        # Build data
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # User verification check: check if user is verified for this property
        # In this step, we can check if they have verified status in the identity model or a verification attempt.
        is_verified_tenant = request.user.is_verified_tenant

        review_status = 'quarantined' if is_anomalous else 'published'

        try:
            review = serializer.save(
                reviewer_user=request.user,
                is_verified=is_verified_tenant,
                status=review_status
            )
        except IntegrityError:
            return Response(
                {"error": "Database error: You have already submitted a review for this property."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Handle velocity anomaly freezing and logging
        if is_anomalous:
            # Rule 5: Never let a burst of positive reviews on a low-history property affect public score. Freeze first.
            prop.score_frozen = True
            prop.save(update_fields=['score_frozen'])
            
            # Log moderation event
            log_moderation_event(
                event_type='quarantine',
                target_type='property',
                target_id=prop.id,
                reason=f"Velocity threshold hit: multiple reviews submitted in a short window.",
                triggered_by='system'
            )
            log_moderation_event(
                event_type='quarantine',
                target_type='review',
                target_id=review.id,
                reason=f"Quarantined due to velocity anomaly on property.",
                triggered_by='system'
            )
        else:
            # Recompute score only if not frozen
            recompute_property_score(prop.id)
            if prop.manager:
                recompute_manager_score(prop.manager.id)

        return Response(serializer.data, status=status.HTTP_201_CREATED)

class ReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        property_id = self.request.query_params.get('property')
        if not property_id:
            return Review.objects.none()
            
        # Standard users only see published reviews. Staff can see quarantined/removed.
        user = self.request.user
        if user and user.is_authenticated and user.is_staff:
            return Review.objects.filter(property_id=property_id).order_by('-created_at')
            
        return Review.objects.filter(property_id=property_id, status='published').order_by('-created_at')
