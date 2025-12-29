# book/utils/recommender.py
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def get_similar_movies(selected_movie, all_movies, top_n=6):
    # Extract combined text for TF-IDF (title + genres + description)
    documents = [movie.description + " " + movie.genre + " " + movie.title for movie in all_movies]

    tfidf = TfidfVectorizer(stop_words='english')
    matrix = tfidf.fit_transform(documents)

    # Index of selected movie
    movie_index = list(all_movies).index(selected_movie)

    # Calculate cosine similarity
    similarities = cosine_similarity(matrix[movie_index], matrix).flatten()

    # Sort and pick top N movies (excluding itself)
    similar_indices = similarities.argsort()[::-1][1:top_n+1]

    similar_movies = [all_movies[i] for i in similar_indices]
    return similar_movies
