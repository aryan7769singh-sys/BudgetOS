# BudgetOS — Team Budget Tracker

A modern, production-ready full-stack Team Budget Tracker application built with React, Node.js, Express, and MongoDB.

![BudgetOS](https://img.shields.io/badge/BudgetOS-Team%20Budget%20Tracker-6366f1?style=for-the-badge)

## 🚀 Live Demo

- **Frontend**: [Deployed on Vercel/Netlify]
- **Backend API**: [Deployed on Render]

## ✨ Features

### 🔐 Authentication
- JWT-based user authentication
- Sign up with team creation or join existing team via invite code
- Role-based access (Admin / Member)

### 💰 Budget Management
- Set and update team budgets
- Real-time budget tracking with progress bars
- Budget threshold notifications (75%, 90%, 100%)

### 💸 Expense Management
- Add, edit, and delete expenses
- Categorized expenses with color-coded tags
- Filter by category, date, and team member
- Search functionality
- Pagination support

### 📊 Visual Analytics Dashboard
- **Pie Chart** — Category-wise spending distribution
- **Bar Chart** — Category comparison
- **Area Chart** — Monthly & daily spending trends
- **Progress Bars** — Budget usage visualization
- Top spenders leaderboard

### 🎨 Modern UI/UX
- Dark theme with glassmorphism design
- Smooth Framer Motion animations
- Fully responsive (mobile + desktop)
- Sidebar navigation
- Real-time status indicators

### 📤 Export & Reports
- CSV export of all expenses
- Budget warnings and notifications

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Deployment | Vercel (Frontend) + Render (Backend) |

## 📁 Project Structure

```
BudgetOS/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Team.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── teams.js
│   │   └── expenses.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── ExpensesPage.jsx
│   │   │   ├── AnalyticsPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## 🛠️ Local Setup

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (free tier)

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/BudgetOS.git
cd BudgetOS
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
# Create .env with VITE_API_URL=http://localhost:5000
npm run dev
```

### 4. Environment Variables

**Backend (.env):**
```env
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/budgetos
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:5000
```

## 🌐 Deployment

### Backend → Render
1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repo, set root directory to `backend`
3. Set build command: `npm install`
4. Set start command: `node server.js`
5. Add environment variables (MONGODB_URI, JWT_SECRET, etc.)

### Frontend → Vercel
1. Import project on [Vercel](https://vercel.com)
2. Set root directory to `frontend`
3. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy!

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register + create team |
| POST | /api/auth/login | Login |
| POST | /api/auth/join-team | Join team with invite code |
| GET | /api/auth/me | Get current user |
| GET | /api/teams/my-team | Get team with budget stats |
| PUT | /api/teams/:id | Update team settings |
| GET | /api/expenses | Get expenses (with filters) |
| POST | /api/expenses | Create expense |
| PUT | /api/expenses/:id | Update expense |
| DELETE | /api/expenses/:id | Delete expense |
| GET | /api/expenses/analytics | Get analytics data |
| GET | /api/expenses/export | Export expenses as CSV |

## 📝 License

MIT License
