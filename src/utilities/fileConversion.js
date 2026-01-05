export const openBinaryPdfInNewTab = (data) => {
  try {
    const blob = new Blob([data], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  } catch (error) {
    //
  }
};

// Function to open base64 PDF in new tab
export const openBase64PdfInNewTab = (base64Data) => {
  try {
    // Remove data URL prefix if present
    const base64String = base64Data.includes(',')
      ? base64Data.split(',')[1]
      : base64Data;

    // Convert base64 to blob
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    // Create object URL and open in new tab
    const url = URL.createObjectURL(blob);
    const newWindow = window.open(url, '_blank');

    // Clean up the URL after opening
    if (newWindow) {
      newWindow.onload = () => {
        URL.revokeObjectURL(url);
      };
    }
  } catch (error) {
    //Error
  }
};
export const base64ToFile = (base64Data, filename = 'invoice.pdf') => {
  try {
    // Remove data URL prefix if present
    const base64String = base64Data.includes(',')
      ? base64Data.split(',')[1]
      : base64Data;

    // Convert base64 to blob
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    // Convert blob to File object
    return new File([blob], filename, { type: 'application/pdf' });
  } catch (error) {
    return null;
  }
};
export const binaryToFile = (data, fileName = "Invoice.pdf") => {
  const blob = new Blob([data], { type: 'application/pdf' });

  // Convert blob to File object
  return new File([blob], fileName, { type: 'application/pdf' });
}