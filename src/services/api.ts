import axios from 'axios';

// http://localhost:5000
// https://algoquad-server.onrender.com
// https://api.algoquad.com

// const baseUrl = "http://localhost:5000";
// const baseUrl = "https://algoquad-server.onrender.com";
const baseUrl = "https://api.algoquad.com";

export const api = axios.create({
  baseURL: `${baseUrl}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});