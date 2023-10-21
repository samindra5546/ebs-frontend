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
const PROD_API = 'http://192.168.145.158:2050/';
const PROD_B2C_API = 'http://192.168.145.158:2060/';

const DEV_API = import.meta.env.VITE_BASE_URL ?? PROD_API;
const DEV_B2C_API = import.meta.env.VITE_B2C_BASE_URL ?? PROD_B2C_API;

// export const BASE_URL = onProduction ? PROD_API : DEV_API;
// export const B2C_BASE_URL = onProduction ? PROD_B2C_API : DEV_B2C_API;

// #### THIS IS FOR TEMPORARY
export const BASE_URL = DEV_API; //---for development server build -----////
export const B2C_BASE_URL = DEV_B2C_API; //---for development server build -----////
