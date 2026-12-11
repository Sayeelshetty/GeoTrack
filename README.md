
# GeoTrack – Full-Stack Geospatial Location Portal

GeoTrack is a full-stack GPS tracking application built using Django, Django REST Framework, PostgreSQL, Next.js, React, TypeScript, Tailwind CSS and Google Maps JavaScript API.

## Features

- Browser GPS location capture
- PostgreSQL location storage
- UUID-based location records
- Latest location retrieval
- Historical location tracking
- Google Maps integration
- Interactive location markers
- InfoWindows with GPS metadata
- Historical travel trails using polylines
- Automatic location synchronization every 30 seconds
- GPS permission and error handling
- Responsive dashboard

## Technology Stack

**Backend:** Python, Django, Django REST Framework, PostgreSQL.

**Frontend:** Next.js, React, TypeScript, Tailwind CSS.

**Maps:** Google Maps JavaScript API.

## Project Structure

```text
GeoTrack/
├── .github/
├── backend/
│   ├── geotrack_core/
│   ├── tracker/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## Backend Installation

```cmd
cd backend
python -m venv venv
venv\Scripts\activate.bat
pip install -r requirements.txt
copy .env.example .env
```

Configure PostgreSQL credentials in backend/.env.

Create the PostgreSQL database:

```sql
CREATE DATABASE geotrack_db;
```

Apply migrations:

```cmd
python manage.py migrate
```

Start Django:

```cmd
python manage.py runserver 127.0.0.1:8000
```

## Frontend Installation

Open another CMD window:

```cmd
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Configure the API URL and Google Maps API key in frontend/.env.local.

## Application URLs

- Frontend: http://localhost:3000
- Backend: http://127.0.0.1:8000
- Django Admin: http://127.0.0.1:8000/admin/

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/locations/ | Save a location |
| GET | /api/v1/locations/latest/ | Get latest locations |
| GET | /api/v1/locations/history/ | Get user location history |

## Database Model

UserLocation:

- id – UUID primary key
- user_identifier – User or device identifier
- latitude – Decimal coordinates
- longitude – Decimal coordinates
- accuracy – GPS accuracy in meters
- timestamp – Automatic record timestamp

## Testing

Backend:

```cmd
cd backend
python manage.py test tracker
```

Frontend:

```cmd
cd frontend
npm run lint
npm run build
```

## Security

- Database credentials are maintained in environment variables.
- Django secret keys are not committed.
- Google Maps API keys should be restricted.
- Actual .env files must never be uploaded.

## Project Purpose

Internship evaluation project for Infra4Sight Technologies Pvt. Ltd.
