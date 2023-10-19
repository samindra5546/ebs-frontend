export const onProduction = import.meta.env.PROD

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS URL !!
 * 
 Update VITE_BASE_URL in .env file 
 for local development backend URL
 * 
**/

// Zahid Bhai
// const PROD_API = 'http://192.168.168.169:8089/api/v1'

// Bashar Bhai
// const PROD_API = 'http://192.168.168.154:8089/api/v1'

// Me
const PROD_API = 'http://localhost:8089/api/v1'

// Server
// const PROD_API = 'http://192.168.145.158:2005/api/v1'

// const PROD_API = "http://192.168.168.60:8089/api/v1";
const DEV_API = import.meta.env.TOUR_BASE_URL ?? PROD_API

// #### THIS IS FOR TEMPORARY
export const TOUR_BASE_URL = DEV_API //---for development server build -----////
