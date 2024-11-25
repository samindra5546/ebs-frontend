export const validFileExtensions = {
  image: ['jpg', 'gif', 'png', 'jpeg', 'svg', 'webp'],
  file: ['pdf']
};

export function isValidFileType(fileName, fileType) {
  return (
    fileName &&
    validFileExtensions[fileType].indexOf(fileName.split('.').pop()) > -1
  );
}

export const MAX_IMAGE_SIZE = 10485760; // 10 MB
export const MAX_PDF_SIZE = 41943040; // 40 MB
