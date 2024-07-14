import axios from 'axios';
import { ADMIN_PANEL_BASE_URL } from '../../constants/ServerEndpoints';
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

const adminPanelAPI = axios.create({ baseURL: ADMIN_PANEL_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(adminPanelAPI);

export default adminPanelAPI;
