# MediSlot

MediSlot is a multi-speciality clinic appointment booking and patient visit tracking platform built with the MERN stack.

## Tech Stack
- **Frontend:** React (Vite) (`frontend/`)
- **Backend:** Express.js (`backend/`)
- **Database:** MongoDB with Mongoose (`backend/database/`)
- **Authentication & Security:** `jsonwebtoken`, `bcrypt`
- **Caching & Async Events:** `node-cache` (`backend/cache/`), Node.js `events` (`backend/events/`)

## Data Collections & Domain Rules
Exact MongoDB collection names:
- `User`: `name`, `email`, `password` (bcrypt hashed), `phone`, `role` (`patient` | `doctor` | `admin`)
- `Doctor`: `name`, `specialization`, `consultationFee`, `isAvailable` (Boolean)
- `Appointment`: `appointmentNo`, `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date`, `timeSlot`, `visitType` (`in-person` | `video`), `fee`, `status` (`booked` | `checked-in` | `in-consultation` | `completed` | `cancelled`)

### Business Rules
- **Fee Calculation:** `fee = doctor.consultationFee` for `in-person`, or `80%` of `consultationFee` rounded to the nearest rupee (`Math.round(consultationFee * 0.8)`) for `video`.
- **Allowed Time Slots:** `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`.

## MongoDB Setup Steps
1. Install MongoDB Community Server (or use MongoDB Atlas) and ensure the `mongod` service is running locally on port `27017`.
2. Verify connectivity using `mongosh` (`mongodb://127.0.0.1:27017`).
3. Create `backend/.env` from `backend/.env.example` (never hardcode credentials in source code):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_secure_jwt_secret
   ```

## Running the Project

### 1. Install Dependencies
From the project root:
```bash
npm run install:all
```

### 2. Run the Backend
From `backend/`:
```bash
cd backend
npm start
# or directly:
node server.js
```
For auto-reload during development:
```bash
npm run dev
```

### 3. Run the Frontend
From `frontend/` (or root):
```bash
cd frontend
npm run dev
```
Configure `frontend/.env` from `frontend/.env.example` (`VITE_API_URL=http://localhost:5000/api/v1`). The Vite dev server runs at `http://localhost:5173`.

## Measurements & Analysis

### Task 2 — Measurements & Analysis
| Build Mode | Main JS Bundle (`index-*.js`) | Separate `DoctorPanel` Chunk | Build Output |
| --- | --- | --- | --- |
| Before lazy loading (eager import) | `202.47 kB` (gzip `64.96 kB`) | None (bundled into main JS) | `dist/assets/index-DQ2Hlcx7.js` |
| After lazy loading (`React.lazy` + `Suspense`) | `202.08 kB` (gzip `65.13 kB`) | `1.72 kB` (gzip `0.82 kB`) | `dist/assets/DoctorPanel-DpwVrDW9.js` |

**Analysis:** Moving `DoctorPanel` to `React.lazy(() => import('./pages/DoctorPanel.jsx'))` wrapped in `<Suspense fallback="Loading doctor tools…">` splits the doctor-only UI into its own chunk (`DoctorPanel-DpwVrDW9.js`, `1.72 kB`), reducing the main entry bundle from `202.47 kB` to `202.08 kB` while deferring download of doctor code until a `doctor` user navigates to `/doctor`. As `DoctorPanel` grows with full queue controls in Task 4, patients never pay the initial download or parse cost for doctor tools.

### Task 3 — Measurements & Analysis
| Metric / Scenario | Cache Miss / Baseline | Cache Hit / Optimized | Notes |
| --- | --- | --- | --- |
| _Pending Task 3 measurement_ | — | — | — |

**Analysis:** _To be documented upon completing Task 3._

### Task 5 — Measurements & Analysis
| Metric / Scenario | Baseline | After Implementation | Notes |
| --- | --- | --- | --- |
| _Pending Task 5 measurement_ | — | — | — |

**Analysis:** _To be documented upon completing Task 5._
