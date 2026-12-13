# Developer Manual

## Installation and Server

1. Install Node.js 22 or later.
2. Open the project directory in a terminal.
3. Run `npm install` to install dependencies.
4. Create a `.env` file in the project directory.
5. Add SUPABASE_URL and SUPABASE_KEY using your Supabase project URL and publishable key.
6. Run `npm start` to start the server.
7. Open http://localhost:3000 in your browser.

Do not commit the `.env` file to GitHub. Do not use Live Server because Express serves both the frontend and backend.

## Database

The application uses a Supabase table named `saved_destinations` with the following columns:

- id: Primary key
- city_name: Text
- latitude: Numeric
- longitude: Numeric
- date_saved: Timestamp

Row Level Security (RLS) must be enabled with policies allowing anonymous users to retrieve and insert saved destinations.

## Server API

| Method | Path | Input and Result |
|---|---|---|
| GET | /api/search | City name; returns matching Open-Meteo cities |
| GET | /api/weather | Latitude and longitude; returns current weather and seven-day forecast |
| GET | /api/destinations | Returns saved destinations |
| POST | /api/destinations | City name, latitude, and longitude; saves and returns the inserted destination |

All four endpoints are called by the frontend using Fetch.

## Known Limitations and Roadmap

Saved destinations are shared among all users. The application does not currently support user authentication, duplicate prevention, rate limiting, or deleting destinations through the website. Saved destinations can only be deleted manually through Supabase. Weather forecasts are limited to seven days. External APIs and map tiles require internet access.

Future improvements include individual user accounts, user-specific saved destinations, deletion functionality, duplicate prevention, caching, rate limiting, accessibility improvements, and automated integration tests.