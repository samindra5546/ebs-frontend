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

// const PROD_API = "http://192.168.168.169:2007/api/v1";
// const PROD_API = 'http://192.168.168.169:8089/api/v1'
const PROD_API = 'http://18.138.20.165:1007/api/v1';
const DEV_API = import.meta.env.VITE_HOTEL_BASE_URL ?? PROD_API;

// #### THIS IS FOR TEMPORARY
export const HOTEL_BASE_URL = DEV_API; //---for development server build -----////

