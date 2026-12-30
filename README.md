# EduMatrix Pro — Complete School Website & Digital Campus Portal

Full-stack School Website + School Management System built with React 18, Node.js, Express, Mongoose, MongoDB Atlas, JWT authentication, and Vercel Blob storage.

---

## Architecture

- **Frontend:** React 18 (`frontend/`), deployed on Vercel (`https://edumatrix-pro.vercel.app`)
  - Public Institutional School Website (`/`, `/about`, `/academics`, `/faculty`, `/activities`, `/gallery`, `/admissions`, `/notices`, `/facilities`, `/alumni`, `/downloads`, `/calendar`, `/careers`, `/contact`)
  - Management Portal (`/portal/login`, `/portal/setup`, `/portal/reset-password`, `/portal/admin/*`, `/portal/teacher/*`, `/portal/staff/*`, `/portal/student/*`)
- **Backend:** Node.js + Express Serverless (`backend/`), deployed on Vercel (`https://edumatrix-pro-api.vercel.app`)
- **Database:** Isolated MongoDB Atlas database (`edumatrix_school`)
- **Media Storage:** Vercel Blob (`@vercel/blob`)

---

## First-Time Administrator Setup

1. Ensure backend environment variables (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `BLOB_READ_WRITE_TOKEN`) are configured securely.
2. Open `/portal/setup` (available automatically only while zero administrator accounts exist in `edumatrix_school`).
3. Create your initial Administrator account interactively. Once created, `/portal/setup` locks permanently and all Teacher, Faculty/Staff, and Student accounts are managed by the Admin inside **Account Management**.

---

## Security Policy

- Never store plaintext passwords in source code, `localStorage`, `.env.example`, or documentation.
- Passwords are stored exclusively as salted `bcryptjs` hashes; password reset tokens are stored as SHA-256 digests.
- All portal routes enforce backend JWT verification and role-based authorization (`admin`, `teacher`, `staff`, `student`).
