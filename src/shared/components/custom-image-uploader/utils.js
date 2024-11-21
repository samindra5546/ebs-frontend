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

