export const onProduction = import.meta.env.PROD;

const DEV_API = import.meta.env.TOUR_ADMIN_BASE_URL;

const SERVER_API = 'http://192.168.145.158:2005';

export const TOUR_BASE_URL = DEV_API ?? SERVER_API;
