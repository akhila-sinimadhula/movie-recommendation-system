import os
import csv
from django.conf import settings
from django.core.files import File
from django.core.files.images import ImageFile
from book.models import Movie  # ✅ replace `your_app` with your actual app name

def run():
    csv_path = os.path.join(settings.BASE_DIR, "movies.csv")
    posters_dir = os.path.join(settings.MEDIA_ROOT, "posters")

    if not os.path.exists(csv_path):
        print(f"❌ CSV file not found at: {csv_path}")
        return

    print(f"📁 Loading movies from: {csv_path}")

    with open(csv_path, newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)

        for row in reader:
            title = row['title']
            genre = row['genre']
            description = row['description']
            rating = float(row.get('rating', 0.0))
            trailer_link = row.get('trailer_link', '')
            download_link = row.get('download_link', '')
            poster_filename = row.get('poster', '')

            # ✅ Full path to poster
            poster_path = os.path.join(posters_dir, poster_filename)

            movie, created = Movie.objects.get_or_create(
                title=title,
                defaults={
                    "genre": genre,
                    "description": description,
                    "rating": rating,
                    "trailer_link": trailer_link,
                    "download_link": download_link,
                },
            )

            if created:
                if os.path.exists(poster_path):
                    with open(poster_path, 'rb') as f:
                        movie.poster.save(poster_filename, File(f), save=True)
                    print(f"✅ {title} added with poster.")
                else:
                    print(f"⚠️ {title} added but poster not found: {poster_path}")
            else:
                print(f"ℹ️ {title} already exists.")
