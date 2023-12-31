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

// const PROD_API = "http://192.168.168.169:8089/api/v1";
// const PROD_API = 'http://192.168.168.169:8089/api/v1'
const PROD_API = 'http://192.168.145.158:2006/api/v1';
const DEV_API = import.meta.env.VITE_TOUR_BASE_URL ?? PROD_API;

// #### THIS IS FOR TEMPORARY
export const TOUR_BASE_URL = DEV_API; //---for development server build -----////

