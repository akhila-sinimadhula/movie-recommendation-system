from rest_framework import serializers
from .models import Movie
from django.contrib.auth.models import User

# Movie Serializer (existing)
class MovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movie
        fields = [
            'id',
            'title',
            'genre',
            'description',
            'poster',        # <-- RETURNS URL DIRECTLY
            'rating',
            'trailer_link',
            'download_link',
            'view_count',
        ]

# Profile Serializer for fetching user profile
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'last_login']

# Response Serializer for user profile API
class UserProfileResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'last_login']
