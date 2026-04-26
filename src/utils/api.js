// Base URL for the backend API.
// Set VITE_API_URL in your .env file to point to your backend,
// e.g.  VITE_API_URL=http://localhost:5000
// Defaults to localhost:5000 for local development.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default BASE_URL;
