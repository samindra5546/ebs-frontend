export async function getFileFromUrl(url) {
  const response = await fetch(url, {
    headers: {
      'sec-fetch-mode': 'no-cors'
    }
  });
  const blob = await response.blob();
  const fileName = url.split('/').at(-1);
  return new File([blob], fileName);
}

