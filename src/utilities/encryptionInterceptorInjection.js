import CryptoJS from 'crypto-js';
import {
  ENCRYPTION_SECRET_KEY,
  ON_PRODUCTION
} from '../constants/envVariables';

const cryptoKey = CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET_KEY);

const encrypt = (requestObject) => {
  const data = CryptoJS.enc.Utf8.parse(
    typeof requestObject === 'string'
      ? requestObject
      : JSON.stringify(requestObject)
  );

  const cipherText = CryptoJS.AES.encrypt(data, cryptoKey, {
    iv: cryptoKey,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return CryptoJS.enc.Base64.stringify(cipherText.ciphertext);
};

const decrypt = (cipherText) => {
  const cipherBytes = CryptoJS.enc.Base64.parse(cipherText);

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: cipherBytes },
    cryptoKey,
    {
      iv: cryptoKey,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }
  ).toString(CryptoJS.enc.Utf8);

  try {
    return JSON.parse(decrypted);
  } catch (error) {
    return decrypted;
  }
};

const encryptUrlParams = (urlWithParams = '') => {
  const [apiEndpoint, searchParamString] = urlWithParams.split('?');
  return !searchParamString
    ? urlWithParams
    : `${apiEndpoint}?${encrypt(searchParamString)}`;
};

const encryptionInterceptorInjection = (axiosInterceptor) => {
  if (ON_PRODUCTION) {
    axiosInterceptor.interceptors.request.use((request) => {
      request.url = encryptUrlParams(request?.url);

      if (request?.data) {
        request.transformRequest = encrypt;
      }

      return request;
    });

    axiosInterceptor.interceptors.response.use(
      (response) => {
        if (response?.data) {
          response.data = decrypt(response.data);
        }

        return response;
      },
      (error) => {
        if (error?.response?.data) {
          error.response.data = decrypt(error?.response?.data);
        }

        return Promise.reject(error);
      }
    );
  }
};

export default encryptionInterceptorInjection;
