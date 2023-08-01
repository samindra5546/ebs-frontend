export const onProduction = import.meta.env.PROD;

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS URL !!
 * 
 Update VITE_BASE_URL in .env file 
 for local development backend URL
 * 
**/
const PROD_API = "https://192.168.145.179";
const DEV_API = import.meta.env.VITE_BASE_URL ?? PROD_API;

// export const BASE_URL = onProduction ? PROD_API : DEV_API;

// #### THIS IS FOR TEMPORARY
export const BASE_URL = DEV_API; //---for development server build -----////
