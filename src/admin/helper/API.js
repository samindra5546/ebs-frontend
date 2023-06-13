// export const onProduction = Boolean(import.meta.env.PROD);
export const onProduction = Boolean(import.meta.env.NODE_ENV === "production");

// BACKEND URLs
const PROD_API = "https://192.168.145.179";
const DEV_API = import.meta.env.REACT_APP_BASE_URL ?? PROD_API;

// export const BASE_URL = !onProduction ? PROD_API : DEV_API; //---for local build -----////
export const BASE_URL = onProduction ? PROD_API : DEV_API;
