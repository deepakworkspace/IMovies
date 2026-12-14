# 🎬 IMovies – Movie Ticket Booking Made Simple

IMovies is a full-stack MERN-based movie ticket booking application designed to make online movie ticket booking simple, convenient, and efficient. Users can browse movies, explore theatres and showtimes, select seats, book tickets, and manage their bookings through an interactive web interface.

## ✨ Features

### 👤 User Features
- User registration and login.
- JWT-based authentication.
- Browse and search movies.
- View movie details and showtimes.
- Explore theatres.
- Interactive seat selection.
- Temporary seat locking with automatic expiry.
- Book movie tickets.
- View booking history.
- Cancel confirmed bookings.

### ⚡ Real-Time Features
- Live seat availability updates using Socket.IO.
- Five-minute temporary seat locking.
- Automatic expiration of seat locks.
- Prevention of conflicting seat bookings.

### 🛠️ Admin Features
- Add, update, and delete movies.
- Manage theatres.
- Manage movie shows.
- Generate seats for shows.
- Admin dashboard with platform statistics.

### 💳 Payment Features
- Simulated payment processing.
- Booking confirmation after successful simulated payment.
- Simulated cancellation and refund workflow.

**Note:** The current application uses simulated payment processing. A real payment gateway has not been integrated.

## 🧰 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Bootstrap 5, CSS |
| Routing | React Router |
| State Management | Redux Toolkit |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Real-Time Communication | Socket.IO |
| Security | Helmet, CORS, express-rate-limit |

## 📁 Project Structure

```text
IMovies/
│
├── client/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       ├── main.jsx
│       ├── index.css
│       └── socket.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd IMovies
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend will normally run at:

`http://localhost:5173`

## 🔗 API Overview

| Module | Base Route | Description |
|---|---|---|
| Authentication | `/api/auth` | Registration, login and user profile |
| Movies | `/api/movies` | Movie listing and management |
| Theatres | `/api/theatres` | Theatre management |
| Shows | `/api/shows` | Show management |
| Seats | `/api/seats` | Seat generation, availability and locking |
| Bookings | `/api/bookings` | Booking, payment and cancellation |
| Dashboard | `/api/dashboard` | Admin dashboard statistics |

Protected API endpoints require a valid JWT token. Administrative operations require admin authorization.

## 🎟️ Seat Booking Workflow

```text
Browse Movies
     ↓
Select Theatre and Show
     ↓
View Available Seats
     ↓
Select and Lock Seats
     ↓
Create Booking
     ↓
Simulated Payment
     ↓
Booking Confirmation
```

## 🔐 Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Helmet security headers.
- CORS configuration.
- API rate limiting.

## 🚀 Future Enhancements

- Integration with a real payment gateway.
- Email and SMS booking notifications.
- Improved analytics and revenue reporting.
- Movie reviews and ratings.
- Deployment and production optimization.

## 👨‍💻 Project Information

**Project Name:** IMovies – Movie Ticket Booking Made Simple

**Developer:** Deepak Kumar

**Branch:** Computer Science and Engineering

**Registration No.:** 23105151034

**Institution:** Government Engineering College, Siwan

**University:** Bihar Engineering University

**Project Type:** Individual Full-Stack Development Project

## Project Documentation

[View Report on Google Drive]

https://drive.google.com/drive/folders/1-iOAVm51m52YPD7_cTsDhf8sBa0qwOkj?usp=drive_link
