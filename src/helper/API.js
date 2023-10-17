export const onProduction = import.meta.env.PROD;

const DEV_API = import.meta.env.VITE_BASE_URL;
const DEV_B2C_API = import.meta.env.VITE_B2C_BASE_URL;

// #### THIS IS FOR TEMPORARY
export const BASE_URL = DEV_API; //---for development server build -----////
export const B2C_BASE_URL = DEV_B2C_API; //---for development server build -----////
