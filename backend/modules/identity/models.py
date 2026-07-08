import uuid
import random
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

# Random public alias helper
ADJECTIVES = [
    "Vibrant", "Lively", "Serene", "Cozy", "Bright", "Sunny", "Peaceful", 
    "Warm", "Grand", "Cool", "Sweet", "Gold", "Royal", "Silver", "Eko", 
    "Proud", "Lagosian", "Happy", "Kind", "Naija", "Calm", "Smart"
]
NOUNS = [
    "Tenant", "Resident", "Eko", "Homeowner", "Neighbor", "Citizen", 
    "Dweller", "Occupant", "Lodger", "Explorer", "Friend", "Guide"
]

def generate_public_alias():
    adj = random.choice(ADJECTIVES)
    noun = random.choice(NOUNS)
    num = random.randint(100, 999)
    return f"{adj}{noun}{num}"

class UserManager(BaseUserManager):
    def create_user(self, phone_number_hash, email=None, password=None, **extra_fields):
        if not phone_number_hash:
            raise ValueError("The Phone Number Hash is required")
        email = self.normalize_email(email) if email else None
        
        # Generate random public alias if not provided
        if 'public_alias' not in extra_fields:
            extra_fields['public_alias'] = generate_public_alias()
            
        user = self.model(
            phone_number_hash=phone_number_hash,
            email=email,
            **extra_fields
        )
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, phone_number_hash, email=None, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(phone_number_hash, email, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    phone_number_hash = models.CharField(max_length=64, unique=True, db_index=True)
    email = models.EmailField(unique=True, null=True, blank=True)
    public_alias = models.CharField(max_length=100)
    is_verified_tenant = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='active')  # active | suspended | banned
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'phone_number_hash'
    REQUIRED_FIELDS = []

    class Meta:
        app_label = 'identity'

    def __str__(self):
        return f"{self.public_alias} ({self.status})"
