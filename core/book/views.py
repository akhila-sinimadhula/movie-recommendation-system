from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Q
from .models import Movie
from .serializers import MovieSerializer
from .models import Watchlist, Movie
from rest_framework import status, permissions
from .serializers import ProfileSerializer, UserProfileResponseSerializer


# ✅ Main API ViewSet for CRUD operations
class MovieViewSet(viewsets.ModelViewSet):
    queryset = Movie.objects.all()
    serializer_class = MovieSerializer

# ✅ Search API for frontend search bar
@api_view(['GET'])
def search_movies(request):
    query = request.GET.get('q', '')
    movies = Movie.objects.filter(
        Q(title__icontains=query) | Q(genre__icontains=query)
    )
    serializer = MovieSerializer(movies, many=True)
    return Response(serializer.data)


from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'detail': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'detail': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

    User.objects.create_user(username=username, password=password)
    return Response({'detail': 'User registered successfully!'}, status=status.HTTP_201_CREATED)
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics
# ✅ Main API ViewSet for CRUD operations
class MovieViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]

    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
    permission_classes = [IsAuthenticated]  # ✅ Only logged-in users can access


from rest_framework.views import APIView

from django.db.models import F
class MovieDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        Movie.objects.filter(pk=pk).update(view_count=F('view_count') + 1)

        movie = Movie.objects.get(pk=pk)
        serializer = MovieSerializer(movie, context={'request': request})  # ✅ FIX
        return Response(serializer.data)



from rest_framework.generics import ListAPIView
from rest_framework.pagination import PageNumberPagination

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 50

class TrendingMoviesView(ListAPIView):
    serializer_class = MovieSerializer
    pagination_class = StandardResultsSetPagination
    permission_classes = [permissions.AllowAny]  # set IsAuthenticated if needed

    def get_queryset(self):
        return Movie.objects.order_by('-view_count', '-rating', '-created_at')

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import F
from django.shortcuts import get_object_or_404
from .models import Movie


class IncrementViewCount(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        Movie.objects.filter(pk=pk).update(view_count=F('view_count') + 1)
        return Response({"detail": "view_count incremented"}, status=200)



from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Movie
from .serializers import MovieSerializer
from .utils.recommender import get_similar_movies

@api_view(['GET'])
def similar_movies(request, movie_id):
    from .models import Movie
    from .utils.recommender import get_similar_movies

    try:
        movie = Movie.objects.get(id=movie_id)
    except Movie.DoesNotExist:
        return Response({"error": "Movie not found"}, status=404)

    all_movies = list(Movie.objects.all())
    similar = get_similar_movies(movie, all_movies)

    # Convert movies to JSON
    data = [{
        "id": m.id,
        "title": m.title,
        "poster": m.poster,
        "genre": m.genre
    } for m in similar]

    return Response(data)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_to_watchlist(request, movie_id):
    user = request.user
    movie = Movie.objects.get(id=movie_id)

    obj, created = Watchlist.objects.get_or_create(user=user, movie=movie)

    if not created:
        return Response({"message": "Movie already in watchlist"})

    return Response({"message": "Added to watchlist"})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_watchlist(request):
    user = request.user
    items = Watchlist.objects.filter(user=user).select_related("movie")
    movies = [item.movie for item in items]

    serializer = MovieSerializer(movies, many=True)
    return Response(serializer.data)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def remove_from_watchlist(request, movie_id):
    user = request.user
    Watchlist.objects.filter(user=user, movie_id=movie_id).delete()
    return Response({"message": "Removed from watchlist"})



from django.contrib.auth import get_user_model
User = get_user_model()
# Add this view near your other API views
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_profile(request):
    """
    Returns basic profile info for logged in user:
    - username
    - email
    - watchlist_count
    - last_login (ISO string or None)
    """
    user = request.user
    watchlist_count = Watchlist.objects.filter(user=user).count()

    data = {
        "username": user.username,
        "email": user.email,
        "watchlist_count": watchlist_count,
        # last_login might be a datetime; convert to ISO string if present
        "last_login": user.last_login.isoformat() if user.last_login else None,
    }
    return Response(data)


# book/views.py
from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def edit_profile(request):
    user = request.user
    username = request.data.get('username', '').strip()

    if not username:
        return Response({"error": "Username cannot be empty"}, status=status.HTTP_400_BAD_REQUEST)

    # Check if username is already taken
    if user.username != username and User.objects.filter(username=username).exists():
        return Response({"error": "Username already exists"}, status=status.HTTP_400_BAD_REQUEST)

    user.username = username
    user.save()

    return Response({"message": "Username updated successfully!"})



from rest_framework.authtoken.models import Token
User = get_user_model()

def login_view(request):
    ...
    token, created = Token.objects.get_or_create(user=user)

    # UPDATE LAST LOGIN
    update_last_login(None, user)

    return Response({
        "token": token.key,
        "username": user.username
    })

# book/views.py (add imports at the top)
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password
from .models import Profile, Watchlist
from .serializers import ProfileSerializer, UserProfileResponseSerializer


# Upload / replace profile picture
@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_profile_photo(request):
    user = request.user
    profile = getattr(user, "profile", None)
    if not profile:
        profile = Profile.objects.create(user=user)

    # Expecting 'profile_pic' in multipart/form-data
    pic = request.FILES.get("profile_pic")
    if not pic:
        return Response({"error": "No file provided"}, status=400)

    profile.profile_pic.save(pic.name, pic, save=True)
    return Response({
        "message": "Profile picture uploaded",
        "profile_pic": request.build_absolute_uri(profile.profile_pic.url)
    })

#

# Change password
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    current_password = request.data.get("current_password")
    new_password = request.data.get("new_password")

    if not current_password or not new_password:
        return Response({"error": "current_password and new_password required"}, status=400)

    if not user.check_password(current_password):
        return Response({"error": "current password incorrect"}, status=400)

    user.set_password(new_password)
    user.save()
    # Optionally update last_login or re-issue tokens
    return Response({"message": "Password changed successfully"})
from django.contrib.auth.signals import user_logged_in
from django.dispatch import receiver
from django.utils import timezone

@receiver(user_logged_in)
def update_last_login_signal(sender, user, request, **kwargs):
    user.last_login = timezone.now()
    user.save(update_fields=["last_login"])
