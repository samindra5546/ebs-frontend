import axios from 'axios';
import { FLIGHT_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const flightAPI = axios.create({ baseURL: FLIGHT_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(flightAPI);

export default flightAPI;

