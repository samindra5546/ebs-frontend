// COMPILE-TIME envs
export const ON_PRODUCTION = import.meta?.env?.PROD || false;
export const ENCRYPTION_SECRET_KEY =
  import.meta?.env?.VITE_ENCRYPTION_SECRET_KEY ||
  'BZVhSEsOi1g5sqrorAWKZULxkZ2d2NBQ';
