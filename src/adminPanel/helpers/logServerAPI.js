import axios from 'axios';

const PROD_LOG_SERVER_BASE_URL = 'http://18.138.20.165:6900';

export const LOG_SERVER_BASE_URL =
  import.meta.env.VITE_LOG_SERVER_BASE_URL ?? PROD_LOG_SERVER_BASE_URL;

const logServerAPI = axios.create({ baseURL: LOG_SERVER_BASE_URL });

export default logServerAPI;
