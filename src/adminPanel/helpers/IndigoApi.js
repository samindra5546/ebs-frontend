import axios from 'axios';

const PROD_INDIGO_BASE_URL = 'http://18.138.20.165:6208';

export const INDIGO_BASE_URL =
  import.meta.env.VITE_PROD_INDIGO_BASE_URL ?? PROD_INDIGO_BASE_URL;

const indigoAPI = axios.create({ baseURL: INDIGO_BASE_URL });

export default indigoAPI;
