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
4. Seed initial doctors (3 available + 1 unavailable):
   ```bash
   cd backend
   npm run seed
   ```
5. To create a doctor login account, register normally via `POST /api/v1/auth/register`, then update the role directly in MongoDB (`mongosh`):
   ```javascript
   use medislot
   db.User.updateOne({ email: "doctor@medislot.com" }, { $set: { role: "doctor" } })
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

### Task 3 — API Design & Richardson Maturity Model
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role always `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password, issue 1h JWT (`{ id, role }`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with consultation fees |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment (`validateAppointment` + slot check) |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own booked appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance appointment to next status |

**Richardson Maturity Model Level:** **Level 2 (HTTP Verbs & Status Codes over Resources)**
The MediSlot API models distinct resource URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`), uses semantic HTTP methods (`GET`, `POST`, `PATCH`), and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) across all outcomes. It stops at Level 2 rather than Level 3 because JSON responses do not embed HATEOAS hypermedia action links.

### Task 4 — Schema Rules, Compound Indexes & Error Mapping
- **Compound Indexes on `Appointment`:**
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` (partial unique index for non-cancelled statuses so cancelled slots can be rebooked).
  - `{ patientId: 1, date: -1 }` (optimizes `GET /api/v1/appointments/my` newest-first sorting).
- **Mapped Mongoose Error Example (`ValidationError` → `400`):**
  ```json
  {
    "success": false,
    "message": "Phone must be a 10-digit number",
    "errors": ["Phone must be a 10-digit number"]
  }
  ```
- **Duplicate Key (`11000` → `409`) & Invalid ObjectId (`CastError` → `400`):** Both are intercepted in `errorMiddleware.js` and returned as `{ "success": false, "message": "..." }` with no raw Mongoose stack traces.

### Task 5 — Measurements & Analysis

#### (b) `GET /api/v1/doctors` Cache Performance (3 MISS vs 3 HIT)
| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `7.63 ms` | `2.01 ms` |
| Run 2 | `4.33 ms` | `1.63 ms` |
| Run 3 | `4.90 ms` | `1.98 ms` |
| **Average** | **`5.62 ms`** | **`1.87 ms`** |

**Interpretation:** Serving the doctor list from in-memory `node-cache` cuts the average response time by ~3x (`5.62 ms` → `1.87 ms` end-to-end, and `< 0.65 ms` server handler time) because it avoids MongoDB query round-trips and BSON deserialization on every morning-rush read.

#### (c) Non-Blocking EventEmitter Console Evidence (`POST /api/v1/appointments`)
```text
[REMINDER] start 2026-12-08T09:03:04.874Z | appointmentNo=MS17967205848534885 doctor=Dr. Ananya Sharma date=2026-12-08 slot=11:30
[POST] [/api/v1/appointments] [201] [36.03 ms]
[REMINDER] done 2026-12-08T09:03:06.885Z | SMS reminder sent for MS17967205848534885
```
The `requestLogger` line confirms `POST /api/v1/appointments` returned `201` in `36.03 ms`, while the 2-second SMS reminder completed asynchronously ~2 seconds later (`[REMINDER] done`).

#### (d) Multi-Instance Scaling Analysis (3 Backend Instances Behind a Load Balancer)
With 3 load-balanced instances, in-process `node-cache` breaks cache consistency because each instance holds its own copy of `doctors:all` and a `PATCH` on instance A leaves stale data on instances B and C—replace it with a shared **Redis** cache so any instance reads and invalidates one central store. Likewise, an in-process `EventEmitter` only runs listeners inside the originating Node process and drops pending 2-second reminders if that instance restarts, so move background jobs to a durable message queue (**BullMQ / Redis** or **RabbitMQ**) consumed by stateless worker processes. Finally, two simultaneous `findOne()` slot-clash checks on different instances can both read "free" before either writes (TOCTOU race condition), so rely on MongoDB's atomic **partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }`) or a Redis distributed lock to reject the second insert with `409`. Externalizing cache, queues, and locking keeps every Express instance **stateless**, allowing horizontal scaling and safe restarts behind the load balancer.
