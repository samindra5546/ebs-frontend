export const onProduction = Boolean(import.meta.env.PROD);

// BACKEND URLs
const devBackendURL = "http://192.168.1.100:8001" ?? null;
const prodBackendURL = "https://example.com";

export const BASE_URL = devBackendURL ? devBackendURL : prodBackendURL;
