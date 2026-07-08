import random
import logging
import redis
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import OTPRequestSerializer, OTPVerifySerializer, UserSerializer
from .utils import hash_phone_number

logger = logging.getLogger(__name__)
User = get_user_model()

# Connect to Redis
try:
    redis_client = redis.from_url(settings.REDIS_URL)
except Exception as e:
    logger.error(f"Failed to connect to Redis: {e}")
    redis_client = None

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

class OTPRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OTPRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        phone_number = serializer.validated_data['phone_number']
        email = serializer.validated_data.get('email')
        
        # In a real environment, we send an SMS OTP.
        # Here we simulate OTP generation and save it to Redis.
        otp_code = "".join(random.choices("0123456789", k=6))
        
        # Use a default fallback code in development
        if settings.DEBUG:
            otp_code = "123456"
            
        # Store OTP in Redis with a 5-minute TTL
        if redis_client:
            redis_key = f"otp:{phone_number}"
            redis_client.setex(redis_key, 300, otp_code)
            logger.info(f"Simulated OTP for {phone_number}: {otp_code}")
        else:
            logger.warning("Redis is unavailable. OTP was not saved in cache.")
            
        return Response({
            "message": "OTP sent successfully (Simulated)",
            "otp_code": otp_code if settings.DEBUG else "Sent to device"
        }, status=status.HTTP_200_OK)

class OTPVerifyView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        phone_number = serializer.validated_data['phone_number']
        otp_code = serializer.validated_data['otp_code']
        
        # Verify OTP code from Redis
        if redis_client:
            redis_key = f"otp:{phone_number}"
            cached_otp = redis_client.get(redis_key)
            if not cached_otp:
                return Response({"error": "OTP expired or not requested"}, status=status.HTTP_400_BAD_REQUEST)
                
            if cached_otp.decode('utf-8') != otp_code:
                return Response({"error": "Invalid OTP code"}, status=status.HTTP_400_BAD_REQUEST)
                
            # OTP is correct, delete it
            redis_client.delete(redis_key)
        else:
            # Fallback for dev if Redis is down
            if otp_code != "123456":
                return Response({"error": "Invalid OTP code (development fallback check)"}, status=status.HTTP_400_BAD_REQUEST)
                
        # Hash phone number to perform database lookup
        phone_hash = hash_phone_number(phone_number)
        
        # Check if user exists, otherwise create
        email = request.data.get('email')
        user, created = User.objects.get_or_create(
            phone_number_hash=phone_hash,
            defaults={"email": email if email else None}
        )
        
        if user.status == 'suspended' or user.status == 'banned':
            return Response({"error": f"User account is {user.status}"}, status=status.HTTP_403_FORBIDDEN)
            
        tokens = get_tokens_for_user(user)
        user_data = UserSerializer(user).data
        
        return Response({
            "tokens": tokens,
            "user": user_data,
            "is_new_user": created
        }, status=status.HTTP_200_OK)

class UserMeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)
