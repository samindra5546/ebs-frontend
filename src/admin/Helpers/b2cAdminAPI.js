export const onProduction = import.meta.env.PROD;

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/
const PROD_API = "http://192.168.168.28:8085";
const PROD_B2C_API = "http://192.168.168.176:7214";

export const B2C_ADMIN_BASE_URL = import.meta.env.VITE_BASE_URL ?? PROD_API;
export const B2C_BASE_URL = import.meta.env.VITE_B2C_BASE_URL ?? PROD_B2C_API;
