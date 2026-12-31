# Scentology — CSCI426 Phase 2

> Full-stack fragrance e-commerce web application built for **CSCI426: Advanced Web Programming (Fall 2026–2027)** at **Lebanese International University (LIU)**.

---

## Overview
**Scentology** delivers a complete fragrance catalog, shopping cart and checkout flow, user authentication with `bcrypt` password hashing, role-based access control (`user` / `admin`), and an **Admin Dashboard** connected to a relational MySQL database[span_0](start_span)[span_0](end_span)[span_1](start_span)[span_1](end_span).

---

## Architecture & Deployment

| Layer | Technology | Hosting |
| :--- | :--- | :--- |
| **Frontend** | React, React Router, Fetch / Axios | GitHub Pages[span_2](start_span)[span_2](end_span)[span_3](start_span)[span_3](end_span)[span_4](start_span)[span_4](end_span)[span_5](start_span)[span_5](end_span) |
| **Backend API** | Node.js, Express, CORS, RBAC Middleware | Railway[span_6](start_span)[span_6](end_span)[span_7](start_span)[span_7](end_span)[span_8](start_span)[span_8](end_span)[span_9](start_span)[span_9](end_span) |
| **Database** | MySQL (`mysql2`) — `users`, `categories`, `products`, `orders`, `order_items`, `contact` | Railway MySQL[span_10](start_span)[span_10](end_span)[span_11](start_span)[span_11](end_span)[span_12](start_span)[span_12](end_span)[span_13](start_span)[span_13](end_span) |
| **CI/CD & VCS** | Git, GitHub, GitHub Actions | GitHub[span_14](start_span)[span_14](end_span)[span_15](start_span)[span_15](end_span) |

---

## Repository Structure

```text
Scentology/
├── .github/workflows/   # GitHub Actions workflow for GitHub Pages deployment
├── backend/             # Node.js / Express REST API and MySQL queries
├── frontend/            # React application (Catalog, Auth, Checkout, Admin)
└── README.md

Setup Instructions
1. Backend (backend/)
        cd backend
        npm install
        npm start

Configure environment variables before running (do not commit real secrets):
• PORT
• DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT
• JWT_SECRET (if enabled)

2.Frontend (frontend/)
cd frontend
npm install
npm start
npm run build
Set the API base URL in your frontend configuration to point to your local backend or Railway deployment.
Live Links
• Frontend (GitHub Pages): https://mohammad-ghanem-lb.github.io/Scentology/
• Backend API (Railway): https://backend-production-a4262af4.up.railway.app
Screenshots
Place UI and database captures under docs/screenshots/ and update as needed:
- **Screenshot 1:** ![Screenshot 1](Screenshot%202026-12-31%20185026.png)
- **Screenshot 2:** ![Screenshot 2](Screenshot%202026-12-31%20185042.png)
- **Screenshot 3:** ![Screenshot 3](Screenshot%202026-12-31%20185058.png)
- **Screenshot 4:** ![Screenshot 4](Screenshot%202026-12-31%20185112.png)
- **Screenshot 5:** ![Screenshot 5](Screenshot%202026-12-31%20185128.png)
