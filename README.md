# 🎬 Movie Recommendation System

A full-stack **Movie Recommendation System** built using **React** for the frontend and **Django REST Framework** for the backend, with **MySQL** as the database.

This application allows users to browse movies, view detailed information, watch trailers, manage a personal watchlist, and get similar movie recommendations.

---

## 🚀 Features

- 🔐 User Authentication using JWT
- 🎥 Movie Listing & Movie Details Page
- ▶️ Watch Movie Trailers (YouTube Embed)
- ⭐ Add / Remove Movies from Watchlist
- 🔁 Similar Movie Recommendations
- 🔒 Protected Routes (Login Required)
- 📱 Responsive User Interface
- 🗂 REST API based architecture

---

## 🛠 Tech Stack

### Frontend
- React.js
- JavaScript (ES6)
- HTML5
- CSS3
- React Router
- Fetch API

### Backend
- Python
- Django
- Django REST Framework
- JWT Authentication

### Database
- MySQL

### Tools
- Git & GitHub
- VS Code
- Postman

---


---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/akhila-sinimadhula/movie-recommendation-system.git
cd movie-recommendation-system
---



Backend Setup:
cd backend
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt


---


Create a .env file:
SECRET_KEY=your_secret_key
DEBUG=True
DB_NAME=movie_db
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306


---



python manage.py migrate
python manage.py runserver


---


Backend runs at:

http://127.0.0.1:8000


---


Frontend Setup (React)
cd frontend
npm install
npm start

---

Frontend runs at:

http://localhost:3000