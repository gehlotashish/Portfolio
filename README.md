# Ashish Gehlot — Full Stack Developer Portfolio (MERN Stack)

A complete, recruiter-ready MERN Stack personal portfolio and integrated Admin CMS built with **React.js, Vite, Tailwind CSS, Framer Motion, Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, and Nodemailer**.

## Project Structure

```text
Portfolio/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   ├── uploads/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── sections/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Features

- **Public Portfolio Sections**:
  1. Sticky Navbar with `AG` logo, active section highlighting, smooth scrolling, mobile drawer, and live CV PDF download
  2. Navy & purple gradient Hero section with 3D developer illustration and social links
  3. About Me section with configurable contact email and dynamic statistics cards
  4. Infinite horizontal Technologies Carousel with pause-on-hover and left/right arrow controls
  5. Featured Projects (FarmWise, VyaparDesk, Personal Portfolio) with detailed modal view
  6. Professional Experience vertical timeline (WEBELEVATE Technologies internship)
  7. Education section (B.Tech – Computer Science with configurable college/university/passing year)
  8. Contact section with validation, honeypot spam protection, rate limiting, MongoDB persistence, and Nodemailer email notifications
  9. Four-column dark gradient Footer with Back to Top button
- **Protected Admin CMS (`/admin`)**:
  - JWT & bcrypt authentication (`/admin/login`)
  - Overview stats & recent messages
  - Full CRUD for Projects (with image upload & featured toggle), Skills, Experience, Education, Contact Messages (mark read/delete), and Profile/CV settings.

## Local Setup

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI, JWT_SECRET, SMTP credentials, and profile details
npm install
npm run seed
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` for the portfolio and `http://localhost:5173/admin` for the Admin Dashboard.

## Production Build & Deployment

### Single-Service Deployment (Render / Railway / VPS)
When `NODE_ENV=production` is set and `frontend/dist` is built, the Express backend automatically serves the compiled React frontend and handles SPA client-side routing:

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm run seed
NODE_ENV=production npm start
```

### Split Deployment (Vercel Frontend + Render/Railway Backend)
1. Deploy `backend/` with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-frontend.vercel.app`, and `SMTP_*` environment variables.
2. Deploy `frontend/` on Vercel with `VITE_API_URL=https://your-backend.onrender.com/api` and `VITE_BACKEND_URL=https://your-backend.onrender.com`.
