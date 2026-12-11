# GeoTrack – Full-Stack Geospatial Location Portal

A full-stack GPS location tracking application built using Django,
Django REST Framework, PostgreSQL, Next.js, React, TypeScript,
Tailwind CSS and Google Maps JavaScript API.

## Features

- Browser GPS location capture
- PostgreSQL location storage
- UUID-based location records
- Latest location retrieval
- Historical location tracking
- Google Maps integration
- Location markers and InfoWindows
- Historical travel trails using polylines
- Automatic GPS synchronization every 30 seconds
- GPS error handling
- Responsive dashboard

## Technology Stack

### Backend
- Python
- Django
- Django REST Framework
- PostgreSQL
- Psycopg2

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Google Maps JavaScript API

## Project Structure

GeoTrack/
├── backend/
│   ├── geotrack_core/
│   ├── tracker/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── .gitignore
└── README.md

## Backend Setup

cd backend

python -m venv venv

venv\Scripts\activate.bat

pip install -r requirements.txt

copy .env.example .env

python manage.py migrate

python manage.py runserver 127.0.0.1:8000

Configure PostgreSQL credentials in backend/.env.

## Frontend Setup

cd frontend

npm install

copy .env.example .env.local

npm run dev

Configure the Django API URL and Google Maps API key in
frontend/.env.local.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/locations/ | Save location |
| GET | /api/v1/locations/latest/ | Latest location per user |
| GET | /api/v1/locations/history/ | Location history |

## Backend Testing

cd backend

python manage.py test tracker

## Frontend Testing

cd frontend

npm run lint

npm run build

## Database Model

UserLocation:

- id (UUID)
- user_identifier
- latitude
- longitude
- accuracy
- timestamp

## Security

- Database credentials are stored in environment variables.
- Django secret keys must not be committed.
- Google Maps API keys should be restricted.
- Environment files containing actual credentials must never be uploaded.

## Project Purpose

Internship evaluation project for Infra4Sight Technologies Pvt. Ltd.