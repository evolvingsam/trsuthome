from django.urls import path
from .views import PropertySearchView, WishlistListCreateView

urlpatterns = [
    path('search/', PropertySearchView.as_view(), name='property_search'),
    path('wishlist/', WishlistListCreateView.as_view(), name='wishlist_list_create'),
]
