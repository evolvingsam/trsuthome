from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('modules.identity.urls')),
    path('api/properties/', include('modules.properties.urls')),
    path('api/reviews/', include('modules.reviews.urls')),
    path('api/landlords/', include('modules.landlord_agent.urls')),
    path('api/verification/', include('modules.verification.urls')),
    path('api/discovery/', include('modules.discovery.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
