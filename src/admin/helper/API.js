// export const onProduction = Boolean(import.meta.env.PROD);
export const onProduction = !Boolean(process.env.NODE_ENV);

// BACKEND URLs
const devBackendURL = "https://192.168.145.179" ?? null;
const prodBackendURL = "https://192.168.145.179";

export const BASE_URL = devBackendURL ? devBackendURL : prodBackendURL;
