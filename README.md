# 🎓 Student Portal — Full Stack

| Part | Tech | Deploy |
|---|---|---|
| `frontend/` | React 18 + Vite + Tailwind + React Router | **Vercel** |
| `backend/` | Node.js + Express + Mongoose + JWT | **Render** |
| Database | MongoDB Atlas (free M0) | Atlas |
| Photos / videos | Cloudinary (direct browser upload, chunked) | Cloudinary |

```
student-portal/
├── backend/
│   ├── .env.example          ← copy to .env, put your passwords/keys here
│   ├── package.json
│   └── src/
│       ├── server.js          ← entry point (npm start)
│       ├── app.js             ← express app, CORS, routes
│       ├── seed.js            ← optional demo photos (npm run seed)
│       ├── config/            ← env check, MongoDB, Cloudinary
│       ├── middleware/auth.js ← JWT role check
│       ├── models/            ← Content, Media, Feedback, LoginLog
│       ├── routes/            ← auth, content, media, feedback, logs, stats
│       └── utils/
└── frontend/
    ├── .env.example          ← VITE_API_URL = backend URL
    ├── vercel.json           ← makes /admin, /home etc. work on refresh
    ├── index.html
    └── src/
        ├── App.jsx            ← routes ( / , /home , /gallery/:mode , /admin )
        ├── api/client.js
        ├── context/           ← AuthContext (in-memory login), ToastContext
        ├── layouts/PortalLayout.jsx
        ├── components/        ← Navbar, Lightbox, AnimatedFlowers, …
        ├── pages/             ← LoginPage, HomePage, GalleryPage
        │   └── admin/         ← AdminPage + Letter / Media / Feedback / Logs tabs
        └── utils/             ← cloudinaryUpload.js, format.js
```

---

## 🔐 Passwords — kahan set karne hain

Dono password **sirf backend** mein rehte hain (frontend code mein kabhi nahi), isliye koi browser ka code dekh kar bhi password nahi nikal sakta.

| Variable | Kaam |
|---|---|
| `STUDENT_PASSWORD` | Student login ka password (aapka chosen roll number, e.g. `2026CS104`). Sirf yahi value daalne par login hoga. |
| `ADMIN_PASSWORD` | `/admin` page ka password. |

- **Local:** `backend/.env` file mein (VS Code se edit karo).
- **Live (Render):** Render dashboard → aapki service → **Environment** → same keys. Change karke **Save** → service auto restart.

> Login **har baar** maanga jaata hai: token sirf page ki memory mein rehta hai (no localStorage / cookies). Refresh, naya tab, ya site dobara kholna = password dobara.
> 15 minute mein 10 se zyada galat attempts par IP temporarily block ho jaata hai.

---

## 💻 1. Local par chalana

**Requirements:** Node.js 18+ (LTS 20/22 best).

```bash
# Terminal 1 - backend
cd backend
cp .env.example .env      # phir .env mein real values bharo
npm install
npm run dev               # http://localhost:5000

# (optional) demo photos/videos daalne ke liye, ek baar:
npm run seed

# Terminal 2 - frontend
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm install
npm run dev               # http://localhost:5173
```

Student portal: `http://localhost:5173` · Admin: `http://localhost:5173/admin`

---

## 🍃 2. MongoDB Atlas (free)

1. https://cloud.mongodb.com → **Create** cluster → **M0 Free**.
2. **Database Access** → Add user (username + password yaad rakho).
3. **Network Access** → Add IP → `0.0.0.0/0` (Render ke IPs fixed nahi hote).
4. **Connect → Drivers** → connection string copy karo. `<password>` replace karo aur `.net/` ke baad database name `student_portal` daalo:
   `mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/student_portal?retryWrites=true&w=majority`
5. Yeh `MONGODB_URI` hai. (Password mein `@ # %` jaise symbols ho to URL-encode karna padega — simple password rakho.)

## ☁️ 3. Cloudinary

1. https://cloudinary.com → free signup.
2. Dashboard → **Cloud name**, **API Key**, **API Secret** copy karo → backend env mein.
3. Kuch aur setup nahi chahiye — uploads signed hain (secret sirf backend ke paas).

> ⚠️ **Free plan limit:** ek image max **10 MB**, ek video max **100 MB**. 300–400 MB videos ke liye paid plan chahiye (code already chunked upload karta hai, plan upgrade karte hi bade files chal jayenge) — ya upload se pehle video compress kar lo (HandBrake, 720p/1080p).

## 🚀 4. Backend → Render

1. Code GitHub pe push karo (`.env` push **mat** karna — `.gitignore` already hai).
2. https://render.com → **New → Web Service** → repo select.
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Node · **Build Command:** `npm install` · **Start Command:** `npm start`
   - **Instance type:** Free
4. **Environment** mein `.env.example` ki saari keys daalo (`NODE_ENV=production`). `FRONTEND_URL` abhi ke liye `http://localhost:5173` rakho — Vercel URL milne ke baad update karna hai.
5. Deploy → URL milega jaise `https://student-portal-api.onrender.com`. Check: `…/api/health` → `{"status":"ok"}`.

> Render free service 15 min idle ke baad so jaati hai; pehla request ~30–60 sec le sakta hai. Login page khulte hi server ko "jagaya" jaata hai aur slow hone par message dikhta hai.

## ▲ 5. Frontend → Vercel

1. https://vercel.com → **Add New → Project** → same repo.
2. **Root Directory:** `frontend` (Framework: Vite auto-detect).
3. **Environment Variables:** `VITE_API_URL` = Render URL (end mein `/` nahi).
4. Deploy → URL milega jaise `https://student-portal.vercel.app`.
5. **Wapas Render** → `FRONTEND_URL` = `https://student-portal.vercel.app` (localhost bhi chahiye to comma se: `https://student-portal.vercel.app,http://localhost:5173`) → Save.

> `VITE_API_URL` change karne ke baad Vercel par **Redeploy** karna padta hai (Vite build time par value bake karta hai).

---

## 🛡️ Admin panel guide

Admin panel kahin link nahi hai. Kholne ke liye URL ke end mein `/admin` likho:
`https://your-site.vercel.app/admin` → admin password → Dashboard.

Upar 4 cards: total photos, videos, feedback, successful student logins.

### 📄 Message & Text tab
- **Letter heading** + **Full letter message** = home page ka "Our Message" box. Enter = new line, khaali line = new paragraph. **👁️ Preview** se dekh lo kaisa dikhega.
- **Gallery / video subtitle** = gallery page heading ke neeche ki line.
- **Home / gallery motto** = neeche phoolon ke beech wali script line.
- **💾 Save Changes** → database mein save. Students ko agle login par naya text dikhega. **↺ Undo changes** = unsaved edits wapas.

### ☁️ Photos & Videos tab
- **Upload:** box mein files drag & drop karo ya click karke choose (multiple allowed) → har file ka caption edit kar sakte ho → **Upload N files**. Progress bar dikhega; upload complete hone tak tab band mat karna. Fail hua to dobara button dabao — sirf failed wale retry honge.
- **Add from a link:** kisi aur jagah hosted image / direct `.mp4` link add karna ho to.
- **Gallery items** list: filter All / Images / Videos.
  - **✏️ Rename** → naya caption → Enter / ✓.
  - **🗑️ Delete** → confirm → database **aur Cloudinary dono** se delete (storage free hoti hai). Undo nahi hota.
  - Thumbnail par click = original file new tab mein.

### 💬 Feedback tab
- Students ka saara feedback, naam + time ke saath. Search box (4+ items par). **✕** = ek delete, **🗑️ Delete all** = sab delete.

### 🎓 Login Logs tab
- Har student login attempt: ✓ success / ✕ wrong password, naam, device (browser · OS), time. Galat admin attempts bhi yahan dikhte hain.
- Filter, ek-ek delete, ya **Clear all**.

**Logout** button se admin session khatam. Page refresh par bhi admin automatically logout hota hai.

---

## 🔌 API reference (backend)

| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/student` | public | `{name?, password}` → token |
| POST | `/api/auth/admin` | public | `{password}` → token |
| GET | `/api/content` | student/admin | letter + subtitles |
| PUT | `/api/content` | admin | update letter etc. |
| GET | `/api/media?type=&page=&limit=` | student/admin | list media |
| GET | `/api/media/signature` | admin | Cloudinary upload signature |
| POST | `/api/media` | admin | save uploaded file / link |
| PATCH | `/api/media/:id` | admin | rename |
| DELETE | `/api/media/:id` | admin | delete (DB + Cloudinary) |
| POST | `/api/feedback` | student | send feedback |
| GET / DELETE | `/api/feedback[/:id]` | admin | list / delete |
| GET / DELETE | `/api/logs[/:id]` | admin | login logs |
| GET | `/api/stats` | admin | dashboard counts |
| GET | `/api/health` | public | health check |
