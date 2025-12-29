from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import similar_movies
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    MovieViewSet, search_movies, register_user,
    MovieDetailView, TrendingMoviesView, IncrementViewCount
)
from .views import add_to_watchlist, get_watchlist, remove_from_watchlist
from .views import (
    # ... other imports ...
    user_profile,
)
from .views import upload_profile_photo, edit_profile, change_password, user_profile

from .views import edit_profile  # make sure this exists


router = DefaultRouter()
router.register(r'movies', MovieViewSet, basename='movie')

urlpatterns = [
    # 🔥 Custom movie routes MUST COME FIRST (before router)
    path('movies/trending/', TrendingMoviesView.as_view(), name='movies-trending'),
    path('movies/<int:pk>/increment-view/', IncrementViewCount.as_view(), name='increment-view'),
    path('movies/<int:pk>/', MovieDetailView.as_view(), name='movie-detail'),
    path('movies/search/', search_movies, name='search_movies'),

    # 🔥 Router URLs (list, create…)
    path('', include(router.urls)),

    # Auth
    path('register/', register_user, name='register'),
    path('token/', TokenObtainPairView.as_view(), name='token'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('similar/<int:movie_id>/', similar_movies),
    path("watchlist/add/<int:movie_id>/", add_to_watchlist),
    path("watchlist/", get_watchlist),
    path("watchlist/remove/<int:movie_id>/", remove_from_watchlist),
    path("profile/", user_profile),   # GET /api/profile/,
    path("profile/upload-photo/", upload_profile_photo),  # POST (multipart)
    path("profile/", edit_profile),  # PATCH -> same path; order matters, but we can add explicit path below
    path("profile/change-password/", change_password),
     path('edit-profile/', edit_profile, name='edit-profile'), 
]
