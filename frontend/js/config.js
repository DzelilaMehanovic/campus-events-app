/*
 * Frontend configuration.
 *
 * By default the backend lives next to the frontend folder:
 *   http://localhost:8000/frontend/            -> http://localhost:8000/backend/
 *   https://campusevents.example.com/frontend/  -> https://campusevents.example.com/backend/
 *
 * Frontend on ANOTHER domain than the backend? Put the full backend URL here, e.g.
 *   const API_URL_OVERRIDE = "https://api.campusevents.example.com/backend/";
 * (and allow the frontend origin in the backend: CORS_ALLOWED_ORIGINS).
 */
const API_URL_OVERRIDE = "";

const Constants = {
    API_BASE_URL: API_URL_OVERRIDE || window.location.origin + window.location.pathname.replace(/frontend\/.*$/, "backend/"),
    ADMIN_ROLE: "admin",
    STUDENT_ROLE: "student",
    TOKEN_KEY: "campusevents_token"
};
