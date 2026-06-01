# 🗺️ Event Locator API

A RESTful backend API built with Node.js, Express, and MongoDB for discovering and managing events by location, category, and date.

## 🚀 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** Helmet, CORS, Rate Limiting
- **Logging:** Morgan

---

## ⚙️ Setup & Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Rename `.env.example` to `.env` and fill in:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### 3. Run the server

```bash
npm run dev    # Development
npm start      # Production
```

---

## 📡 API Endpoints

### Auth Routes (`/api/auth`)

| Method | Endpoint           | Description        | Access  |
|--------|--------------------|--------------------|---------|
| POST   | /api/auth/register | Register new user  | Public  |
| POST   | /api/auth/login    | Login user         | Public  |
| GET    | /api/auth/me       | Get logged-in user | Private |

### Event Routes (`/api/events`)

| Method | Endpoint                | Description                      | Access              |
|--------|-------------------------|----------------------------------|---------------------|
| GET    | /api/events             | Get all events (filter/search)   | Public              |
| GET    | /api/events/nearby      | Get events near a location       | Public              |
| GET    | /api/events/stats       | Get event statistics             | Admin only          |
| POST   | /api/events             | Create new event                 | Organizer/Admin     |
| GET    | /api/events/:id         | Get event by ID                  | Public              |
| PUT    | /api/events/:id         | Update event                     | Owner/Admin         |
| DELETE | /api/events/:id         | Delete event                     | Owner/Admin         |
| POST   | /api/events/:id/rsvp    | RSVP to an event                 | Private             |
| DELETE | /api/events/:id/rsvp    | Cancel RSVP                      | Private             |

---

## 🔍 Query Parameters for GET /api/events

| Parameter | Example            | Description                  |
|-----------|--------------------|------------------------------|
| category  | ?category=music    | Filter by category           |
| city      | ?city=Delhi        | Filter by city               |
| country   | ?country=India     | Filter by country            |
| status    | ?status=upcoming   | Filter by status             |
| date      | ?date=2025-01-01   | Events from this date        |
| search    | ?search=tech talk  | Text search                  |
| isPaid    | ?isPaid=false      | Free or paid events          |
| page      | ?page=2            | Pagination                   |
| limit     | ?limit=5           | Results per page             |
| sortBy    | ?sortBy=date       | Sort field                   |
| order     | ?order=asc         | Sort order (asc/desc)        |

---

## 📍 Nearby Events

```
GET /api/events/nearby?lat=28.6139&lng=77.2090&radius=20
```
Returns events within `radius` km of the given coordinates.

---

## 🔐 Authentication

All protected routes require:
```
Authorization: Bearer <your_token>
```

**Roles:** `user` → `organizer` → `admin`

---

## 🌐 Deployment on Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo and set env variables
4. Build: `npm install` | Start: `node server.js`

---

## 📂 Folder Structure

```
event-locator/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   └── eventController.js
├── middleware/
│   ├── auth.js
│   ├── errorHandler.js
│   └── logger.js
├── models/
│   ├── User.js
│   └── Event.js
├── routes/
│   ├── auth.js
│   └── events.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```
