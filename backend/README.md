# News & Alert Analytics Engine Backend

A Node.js + Express + MongoDB architecture that ingests news articles, extracts matching tags based on content, updates category summaries atomically, and monitors dynamic alert thresholds within sliding timeframes.

## Tech Stack
*   **Runtime**: Node.js
*   **Web Framework**: Express
*   **Database**: MongoDB (Object modeling via Mongoose)
*   **Validation**: Joi
*   **Logging**: Morgan
*   **Cors**: CORS middleware

---

## Folder Layout
```
backend/
├── config/
│   └── db.js                 # MongoDB connection using Mongoose
├── controllers/
│   ├── newsController.js     # Handler for News pagination & filtering
│   ├── analyticsController.js# Handler for CategorySummary ratio calculations
│   └── alertController.js    # Handler for Alert configuration & threshold scanning
├── middlewares/
│   ├── errorHandler.js       # Centralized error mapping middleware
│   └── validate.js           # Generic Joi request validation middleware
├── models/
│   ├── NewsArticle.js        # Articles model + indexes (category, timestamp)
│   ├── CategorySummary.js    # Ingest counters cache + unique index
│   └── AlertRule.js          # Conditional limits settings + category index
├── routes/
│   ├── newsRoutes.js         # Endpoint definitions of GET /api/news
│   ├── analyticsRoutes.js    # Endpoint definitions of GET /api/analytics
│   └── alertRoutes.js        # Endpoint definitions of POST/GET alerts
├── scripts/
│   ├── seed.js               # Database population script (inserts ~200 documents)
│   ├── queryDB.js            # DB inspectors helper
│   ├── testEndpoints.js      # Runs end-to-end integration API testing
│   └── testErrors.js         # Validates centralized error formats
├── services/
│   ├── parserService.js      # Keyphrase tags parser
│   └── newsSimulator.js      # Real-time background news generator
├── app.js                    # Express app configuring & middleware mounts
└── server.js                 # App startup entrypoint
```

---

## Setup & Running

### 1. Requirements
- Node.js installed (LTS recommended)
- Local MongoDB running on port `27017`

### 2. Install Dependencies
Run from the `backend/` directory:
```bash
npm install
```

### 3. Environment Setup
Configure your environment by duplicating `.env.example` to `.env`:
```properties
PORT=5000
MONGO_URI=mongodb://localhost:27017/news-alert-analytics
NODE_ENV=development
START_SIMULATOR=true
```
*   `START_SIMULATOR`: Set to `true` to kick off the background mock article generator (ticks every 2–5 seconds). Set to `false` for standalone API hosting.

### 4. Seed Database
Ingest ~200 dummy news articles and matching category summaries:
```bash
node scripts/seed.js
```

### 5. Running the App
*   **Production/Standard mode**:
    ```bash
    npm start
    ```
*   **Development mode** (reloads on code adjustments via nodemon):
    ```bash
    npm run dev
    ```

---

## API Endpoints & Sample Curl Commands

All error responses across the API are returned in the following layout:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE_STRING",
    "message": "Human readable error details",
    "details": null
  }
}
```

### 1. GET /api/news
Retrieves a paginated list of news articles, sorted in reverse chronological order. Filterable by category or source.
*   **Query Parameters**:
    - `page` (optional integer, default `1`)
    - `limit` (optional integer, default `10`)
    - `category` (optional string)
    - `source` (optional string)
*   **Curl**:
    ```bash
    curl -X GET "http://localhost:5000/api/news?page=1&limit=2&category=Technology"
    ```

### 2. GET /api/analytics/summary
Provides news category distributions and percentage ratios by reading directly from `CategorySummary`.
*   **Curl**:
    ```bash
    curl -X GET "http://localhost:5000/api/analytics/summary"
    ```

### 3. POST /api/alerts/configure
Configures threshold criteria for triggering alerts inside target categories.
*   **Payload**:
    ```json
    {
      "category": "Technology",
      "threshold": 5,
      "windowMinutes": 10
    }
    ```
*   **Curl**:
    ```bash
    curl -X POST "http://localhost:5000/api/alerts/configure" \
      -H "Content-Type: application/json" \
      -d '{"category":"Technology","threshold":5,"windowMinutes":10}'
    ```

### 4. GET /api/alerts/status
Evaluates configured alert rules against recent article volumes. Checks if articles in the last `windowMinutes` equal or exceed the `threshold`.
*   **Curl**:
    ```bash
    curl -X GET "http://localhost:5000/api/alerts/status"
    ```

---

> [!NOTE]
> **Future Scope Notice**: Rate limiting modules and asynchronous processing queues (Module D) will be added in a later development phase. All article saving is currently handled synchronously via direct MongoDB connections.
