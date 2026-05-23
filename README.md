# DevPulse API - B7A2

Internal Tech Issue & Feature Tracker API

## Tech Stack
- Node.js
- Express.js
- TypeScript
- PostgreSQL (Raw SQL)
- JSON Web Token (JWT)
- bcrypt

## Setup
1. Clone the repository
2. Run `npm install`
3. Setup PostgreSQL database and update `.env` file with `DATABASE_URL`
4. Run `npm run dev` for development server
5. Run `npm run build` and `npm start` for production

## API Endpoints
- POST `/api/auth/signup` - Register a new user
- POST `/api/auth/login` - Authenticate user
- POST `/api/issues` - Create an issue
- GET `/api/issues` - Get all issues (query: sort, type, status)
- GET `/api/issues/:id` - Get a single issue
- PATCH `/api/issues/:id` - Update an issue
- DELETE `/api/issues/:id` - Delete an issue
# B7A2
