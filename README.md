# Scentology — CSCI426 Phase 2

> Full-stack fragrance e-commerce web application built for **CSCI426: Advanced Web Programming (Fall 2026–2027)** at **Lebanese International University (LIU)**.

---

## Overview
**Scentology** delivers a complete fragrance catalog, shopping cart and checkout flow, user authentication with `bcrypt` password hashing, role-based access control (`user` / `admin`), and an **Admin Dashboard** connected to a relational MySQL database.

---

## Architecture & Deployment

| Layer | Technology | Hosting |
| :--- | :--- | :--- |
| **Frontend** | React, React Router, Fetch / Axios | GitHub Pages
| **Backend API** | Node.js, Express, CORS, RBAC Middleware | Railway
| **Database** | MySQL (`mysql2`) — `users`, `categories`, `products`, `orders`, `order_items`, `contact` | Railway MySQL
| **CI/CD & VCS** | Git, GitHub, GitHub Actions | GitHub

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


## Links & Deployment

- **GitHub Repository:** https://github.com/Mohammad-Ghanem-lb/Scentology
- **Frontend (GitHub Pages):** https://mohammad-ghanem-lb.github.io/Scentology/
- **Backend API (Railway):** https://backend-production-a4262af4.up.railway.app
- **Database (Railway MySQL):** Hosted on Railway (`mysql-volume`, internal/private connection — credentials omitted for security)
