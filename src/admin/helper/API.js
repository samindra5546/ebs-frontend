// export const onProduction = Boolean(import.meta.env.PROD);
export const onProduction = !Boolean(process.env.NODE_ENV);
console.log(onProduction);

// BACKEND URLs
const devBackendURL = "https://192.168.145.179" ?? null;
const prodBackendURL = "https://example.com";

export const BASE_URL = devBackendURL ? devBackendURL : prodBackendURL;
