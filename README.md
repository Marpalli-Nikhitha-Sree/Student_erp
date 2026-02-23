# Student ERP (MERN)

This is a starter Student ERP system built with the MERN stack (MongoDB, Express, React, Node). It includes three roles: Admin, Faculty, and Student. The repository contains a minimal backend API and a React frontend scaffold to get you started.

Quick start (backend):

1. cd backend
2. cp .env.example .env and set MONGO_URI and JWT_SECRET
3. npm install
4. npm run dev

Default credentials (seeded via script):

- Admin: admin@example.com / adminpass
- Faculty: faculty@example.com / facultypass
- Student: student@example.com / studentpass

To create these in your DB run from the backend folder:

```bash
npm run seed
```

Quick start (frontend):

1. cd frontend
2. npm install
3. npm start

See each folder's README sections for details on routes and UI components.

Start the app (copy-paste these commands into your terminal)

Follow these exact steps in two terminals (zsh). First, backend:

```bash
# Terminal A: backend
cd /Users/marpallinikhithasree/Desktop/ead_project/backend
# (only if you haven't already) copy env example
cp .env.example .env
# edit .env to set MONGO_URI and JWT_SECRET if needed (PORT defaults to 5001)
npm install
# create default users (admin/faculty/student)
npm run seed
# start the backend (nodemon auto-restarts on changes)
npm run dev
```

Then, frontend in a second terminal:

```bash
# Terminal B: frontend
cd /Users/marpallinikhithasree/Desktop/ead_project/frontend
npm install
# make sure frontend/.env has REACT_APP_API_URL=http://localhost:5001/api
# if you modify frontend/.env, restart the dev server
npm start
```

Open the app in your browser (React dev server will show the exact URL, typically http://localhost:3000 or http://localhost:3001).

Default seeded credentials (use these to log in):

- Admin: admin@example.com / adminpass
- Faculty: faculty@example.com / facultypass
- Student: student@example.com / studentpass

Notes:
- Backend default port is 5001 to avoid common macOS conflicts on port 5000 (AirPlay/ControlCenter).
- If you see "Login failed", check DevTools > Network to confirm the login request went to the correct backend port.
- If MongoDB is not running, start your local MongoDB instance or update `MONGO_URI` to a reachable DB.
# Student_erp
