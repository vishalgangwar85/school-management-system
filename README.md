# 🎓 EduMatrix Pro — School Management System

Full-stack School Management System with dark-theme UI, JWT auth, role-based dashboards.

---

## 🚀 Setup in 5 Steps

### Step 1 — Get MongoDB URI
1. Go to https://mongodb.com/atlas → Create free account
2. Create free M0 cluster → Connect → copy the URI:
   `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/school_db`

---

### Step 2 — Configure Backend
```bash
cd sms/backend
```
Open `.env` and edit line 3 — replace YOUR_USERNAME and YOUR_PASSWORD with real values.

---

### Step 3 — Run Backend
```bash
cd sms/backend
npm install
npm run dev
```
Expected output: `✅ MongoDB Connected` + `🎓 EduMatrix Server running on http://localhost:5000`

---

### Step 4 — Seed Demo Data (keep backend running, open new terminal)
```bash
cd sms/backend
npm run seed
```

---

### Step 5 — Run Frontend (new terminal)
```bash
cd sms/frontend
npm install
npm start
```
Opens at http://localhost:3000 ✅

---

## 🔑 Demo Login Credentials

| Role    | Email                | Password     |
|---------|----------------------|--------------|
| Admin   | admin@school.com     | Admin@123    |
| Teacher | sarah@school.com     | Teacher@123  |
| Student | aryan@school.com     | Student@123  |

> On login page click the Quick Demo buttons to auto-fill!

---

## 📡 API Routes

**Auth:** POST /api/auth/login · GET /api/auth/me · PUT /api/auth/profile
**Admin:** /api/admin/dashboard · /api/admin/students · /api/admin/teachers · /api/admin/classes · /api/admin/fees
**Teacher:** /api/teacher/dashboard · /api/teacher/students · /api/teacher/attendance · /api/teacher/marks
**Student:** /api/student/dashboard · /api/student/attendance · /api/student/marks · /api/student/fees

---

## 🌐 Deploy

**Frontend → Vercel:**
```bash
cd frontend && npm run build && npx vercel --prod
```

**Backend → Render:**
- Connect GitHub → Build: `npm install` → Start: `node server.js`
- Add all env vars from `.env` in Render dashboard
- Set CLIENT_URL to your Vercel URL

---

## ✅ Features
- JWT login — Admin / Teacher / Student roles
- Admin: CRUD Students, Teachers, Classes, Fees, Analytics charts
- Teacher: Bulk attendance marking, marks upload
- Student: View attendance, marks by subject, fees, profile
- Search, filter, pagination on all pages
- Dark portfolio theme with glow effects
- Fully responsive (mobile + tablet + desktop)

*EduMatrix Pro © 2025*
