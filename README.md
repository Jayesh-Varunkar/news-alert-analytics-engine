# News & Alert Analytics Engine

This is a full-stack real-time news analytics and alert configuration dashboard. It contains two main components:
1. **Backend (`/backend`)**: Node.js + Express + MongoDB service that processes news articles in real-time and monitors category alert thresholds.
2. **Frontend (`/frontend`)**: A React + Vite dashboard displaying news widgets, category analytics charts, and alert config selectors.

---

## Getting Started

### 1. Requirements
Ensure you have the following installed on your system:
- **Node.js** (LTS recommended)
- **MongoDB** running locally on port `27017`

---

## Running the Backend

Check the [Backend README](./backend/README.md) for full details.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables in `.env` (refer to `.env.example`):
   ```properties
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/news-alert-analytics
   START_SIMULATOR=true
   ```
4. Seed the database:
   ```bash
   node scripts/seed.js
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   The backend will be running at `http://localhost:5000`.

---

## Running the Frontend

The React frontend client consumes the backend REST API endpoints.

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the frontend dashboard in your browser at:
   `http://localhost:3000` (defined in `vite.config.js`).

> [!IMPORTANT]
> **Backend Dependency Note**: The React client expects the backend instance to already be running at `http://localhost:5000`. Please make sure the backend is active before navigating the dashboard.
