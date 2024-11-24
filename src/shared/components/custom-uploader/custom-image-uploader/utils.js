// Helper function to convert File object to Base64
export function convertFileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) =>
      reject(`Failed to convert file to Base64: ${error}`);
    reader.readAsDataURL(file);
  });
}

/**
 * Extracts the file name with extension from a given URL.
 *
 * @param {string} url - The input URL from which to extract the file name.
 * @returns {string | null} - The file name with extension if found, or `null` if invalid or no file name exists.
 *
 * @example
 * getFileNameFromUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
 * return: "dummy.pdf"
 */
export function getFileNameFromUrl(url) {
  try {
    // Parse the input URL using the URL constructor
    const parsedUrl = new URL(url);

    // Extract the pathname and split it to get the last segment (the file name)
    const fileName = parsedUrl.pathname.split('/').pop();

    // Decode URI components for readability (handles encoded characters like %20)
    return fileName ? decodeURIComponent(fileName) : null;
  } catch (error) {
    // Log an error for debugging purposes if the URL is invalid
    console.error('Invalid URL:', error.message);

    // Return null for invalid URLs or unexpected errors
    return null;
  }
}

