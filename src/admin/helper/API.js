// export const onProduction = Boolean(import.meta.env.PROD);
export const onProduction = !Boolean(process.env.NODE_ENV);

// BACKEND URLs
export const BASE_URL =
  process.env.REACT_APP_BASE_URL ?? "https://192.168.145.179";
