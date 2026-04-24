# Marketing Event Portal

A full-stack **Next.js 15** application — frontend + API routes in one codebase — ready for **Vercel** deployment.

## Services Needed (All Free Tiers)

| Service | Purpose | Sign Up |
|---------|---------|---------|
| **MongoDB Atlas** | Database (free M0 cluster) | [cloud.mongodb.com](https://cloud.mongodb.com) |
| **Cloudinary** | File uploads (images, PDFs, docs) | [cloudinary.com](https://cloudinary.com) |
| **Vercel** | Hosting | [vercel.com](https://vercel.com) |

---

## Local Development

### 1. Fill in `.env.local`
```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/marketing-portal
JWT_SECRET=any_long_random_string
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 2. Seed the database
```powershell
cd "d:\marketing event\app"
node scripts/seed.cjs
```

### 3. Start dev server
```powershell
npm run dev   # → http://localhost:3000
```

---

## Deploy to Vercel

1. Push the `app/` folder to a GitHub repo
2. Import the repo in Vercel
3. Set **Root Directory** → `app` (or move files to root)
4. Add all 5 environment variables in Vercel → Settings → Environment Variables
5. Click Deploy ✅

---

## Demo Login Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@portal.com | admin123 |
| Groceries | groceries@portal.com | pass123 |
| Cooking | cooking@portal.com | pass123 |
| Marketing | marketing@portal.com | pass123 |
| Finance | finance@portal.com | pass123 |
| Sales | sales@portal.com | pass123 |

> Use the **Quick Login** buttons on the login page for instant one-click access.

---

## Project Structure

```
app/
├── scripts/seed.cjs          # Database seeder
├── src/
│   ├── app/
│   │   ├── api/              # ← Backend (Next.js API Routes)
│   │   │   ├── auth/login/   POST  Login
│   │   │   ├── auth/me/      GET   Get current user
│   │   │   ├── updates/      GET+POST  All updates
│   │   │   ├── updates/[id]/ PUT+DELETE  Single update
│   │   │   ├── updates/department/[name]/  GET  Dept updates
│   │   │   ├── dashboard/summary/  GET  Dashboard data
│   │   │   ├── users/        GET+POST  User management
│   │   │   └── users/[id]/   DELETE  Remove user
│   │   ├── login/            Login page
│   │   ├── dashboard/        Main dashboard
│   │   ├── department/[name] Department details
│   │   ├── updates/new/      Post new update
│   │   └── admin/users/      Admin user management
│   ├── components/           Reusable UI components
│   ├── context/AuthContext   Auth state (JWT + localStorage)
│   ├── lib/
│   │   ├── api.js            Axios client
│   │   ├── auth.js           JWT helpers
│   │   ├── cloudinary.js     File upload/delete
│   │   └── db.js             MongoDB connection (serverless-cached)
│   └── models/               Mongoose models
└── jsconfig.json             @/ path alias → src/
```

## Features
- 🔐 JWT auth + RBAC (Admin / 5 Department Heads)
- 📊 Live dashboard with weighted progress scores
- 📝 Post updates with title, content, status, file attachments
- 📂 Drag & drop file upload → Cloudinary (PNG, JPG, PDF, XLSX, DOCX)
- ✏️  Inline edit & delete (own updates; Admin can edit all)
- 👤 Admin: create and delete user accounts
- 📱 Fully responsive dark glassmorphism UI
