import axios from "axios";
import tokenInterceptorInjection from "../../utilities/tokenInterceptorInjection";

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const PROD_FLIGHT_BASE_URL = "http://192.168.168.28:7081";
const PROD_FLIGHT_ADMIN_BASE_URL = "http://192.168.145.158:5000";

export const FLIGHT_BASE_URL =
  import.meta.env.VITE_FLIGHT_BASE_URL ?? PROD_FLIGHT_BASE_URL;

export const FLIGHT_ADMIN_BASE_URL =
  import.meta.env.VITE_FLIGHT_ADMIN_BASE_URL ?? PROD_FLIGHT_ADMIN_BASE_URL;

const flightAPI = axios.create({ baseURL: FLIGHT_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(flightAPI);
}, 0);

export default flightAPI;
