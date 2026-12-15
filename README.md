# Pocketwise – Personal Finance Tracker with AI Insights

Stack: React (Vite) + Node.js/Express + MongoDB + Chart.js.
No paid API: the "AI" insights are calculated by the server from your own data, so the app works offline
(fonts and charts are bundled, and MongoDB can run locally).

## Features
- Register / login (JWT), add and delete income and expenses
- Charts: spending by category, income vs spending for 6 months
- AI insights, e.g. "You spend more on Food than anything else"
- Monthly budgets with progress bars
- Monthly report: totals, comparison with last month, category breakdown, biggest expenses, CSV download, print / save as PDF

## Run in VS Code (two terminals)
Needs Node 18+ and MongoDB running locally (or an Atlas connection string).

Terminal 1 – backend
    cd server
    npm install
    copy .env.example to .env  (set MONGO_URI and JWT_SECRET)
    npm run dev

Terminal 2 – frontend
    cd client
    npm install
    npm run dev
Open http://localhost:5173

## Production (optional)
    cd client && npm run build
Then run the server; it serves client/dist at http://localhost:5000.

## API
POST /api/auth/register · POST /api/auth/login · GET /api/auth/me
GET/POST /api/transactions · GET /api/transactions/summary · DELETE /api/transactions/:id
GET/POST /api/budgets · DELETE /api/budgets/:id
GET /api/insights · GET /api/reports?month=YYYY-MM

# PocketWise_Project_Web
Personal Finance Management Website using React, Node.js, Express and MongoDB
