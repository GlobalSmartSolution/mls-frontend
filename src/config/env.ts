// src/config/env.ts

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export const MLS_BACKEND_API_BASE_URL =
  import.meta.env.VITE_MLS_BACKEND_API_BASE_URL ?? API_BASE_URL;

export const ANALYTICS_API_BASE_URL =
  import.meta.env.VITE_ANALYTICS_API_BASE_URL ?? API_BASE_URL;

