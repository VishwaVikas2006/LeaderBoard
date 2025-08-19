## Leaderboard App (Node.js + React + MongoDB)

Simple leaderboard where you can select a user, claim random points (1–10), add new users, and see live rankings. Includes claim history and real‑time updates via Socket.IO.

### Architecture
- Backend: Node.js, Express, MongoDB (Mongoose), Socket.IO
- Frontend: React (Vite), Socket.IO client

### Run locally
1) Backend
```bash
cd server
npm install
# Copy env template and set your values
cp .env.example .env
# Example:
# MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/leaderboard
# PORT=4000
npm start
```

2) Frontend (new terminal)
```bash
cd client
npm install
# Copy env template and set API base if different
cp .env.example .env
# Example:
# VITE_API_BASE=http://localhost:4000
npm run dev -- --host
```

Open the Vite URL (e.g., http://localhost:5173). Backend runs at http://localhost:4000 by default.

### Features
- Select any user and click Claim to add 1–10 random points
- Add new users (persisted in DB)
- Live leaderboard with ranks (desc by total points)
- Claim history API

### API Endpoints
- `GET /api/users` – list users
- `POST /api/users` – body: `{ name }`
- `POST /api/claim` – body: `{ userId }` → returns `{ points, user, history }`
- `GET /api/leaderboard` – ranked list
- `GET /api/history?userId=<id>` – last 100 claim records

### Security & Secrets
- Do not commit secrets. Use `.env` files which are ignored by git via the root `.gitignore`.
- Server reads `MONGO_URI` and optional `PORT` from `server/.env`.
- Client reads `VITE_API_BASE` from `client/.env` (defaults to `http://localhost:4000`).

### Seeding
On first server start, 10 users are inserted if the collection is empty: Rahul, Kamal, Sanak, Pooja, Amit, Priya, Neha, Rohan, Sneha, Vishwa.

### Deploy notes
- Move all secrets to environment variables.
- Set `VITE_API_BASE` to your deployed API URL.

# LeaderBoard
