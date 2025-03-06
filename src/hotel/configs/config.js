export const configs = {
  MAX_INPUT_DIGIT: import.meta.env.VITE_TOUR_MAX_INPUT_DIGIT || 9999999.99,
  MAX_INPUT_TEXT: import.meta.env.VITE_TOUR_MAX_INPUT_TEXT || 250,
  MAX_IMAGE_SIZE: import.meta.env.VITE_TOUR_MAX_IMAGE_SIZE || 10485760, // 10 MB
  MAX_PDF_SIZE: import.meta.env.VITE_TOUR_MAX_PDF_SIZE || 41943040 // 40 MB
};
