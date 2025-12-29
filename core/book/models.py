from django.db import models
from django.contrib.auth.models import User

class Movie(models.Model):
    title = models.CharField(max_length=100)
    genre = models.CharField(max_length=50)
    description = models.TextField()
    poster = models.URLField(max_length=500, blank=True, null=True)
    rating = models.FloatField(default=0.0)  # IMDb-style rating (0.0–10.0)
    trailer_link = models.URLField(blank=True, null=True)  # YouTube link
    download_link = models.URLField(blank=True, null=True)  # Google Drive or other link
    file = models.FileField(upload_to='movies/', blank=True, null=True)  # NEW
    view_count = models.IntegerField(default=0)      # <-- added
    #file = models.FileField(upload_to='movies/', blank=True, null=True)  # NEW field
    created_at = models.DateTimeField(auto_now_add=True, null=True)


    def __str__(self): 
        return self.title
class Amenities(models.Model):
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name
class Watchlist(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'movie')  # prevents duplicates

    def __str__(self):
        return f"{self.user.username} → {self.movie.title}"
    

    # book/models.py (append or add)
from django.db import models
from django.conf import settings
from django.dispatch import receiver
from django.db.models.signals import post_save
from django.contrib.auth import get_user_model

User = get_user_model()

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    profile_pic = models.ImageField(upload_to="profile_pics/", null=True, blank=True)

    def __str__(self):
        return f"Profile({self.user.username})"

# Create Profile on user creation
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)


@property
def download_url(self):
    if self.file:
            # in many deployments, file.url is already the correct relative path like /media/movies/xxx
        return self.file.url
    return self.download_link or None