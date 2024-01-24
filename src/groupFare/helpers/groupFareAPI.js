import axios from 'axios';
import CryptoJS from 'crypto-js';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_GROUPFARE_ADMIN_BASE_URL = 'http://192.168.61.26:5003';

export const GROUPFARE_ADMIN_BASE_URL =
  import.meta.env.VITE_GROUPFARE_ADMIN_BASE_URL ??
  PROD_GROUPFARE_ADMIN_BASE_URL;

const groupFareAPI = axios.create({ baseURL: GROUPFARE_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(groupFareAPI);

function encrypt(requestObject, secret = '@#%FWFJW#R(%adfs') {
  var key = CryptoJS.enc.Utf8.parse(secret);
  const data = CryptoJS.enc.Utf8.parse(
    typeof requestObject === 'string'
      ? requestObject
      : JSON.stringify(requestObject)
  );

  // Encrypt the plaintext
  var cipherText = CryptoJS.AES.encrypt(data, key, {
    iv: key,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return cipherText.toString();
}

function decrypt(cipherText, secret = '@#%FWFJW#R(%adfs') {
  var key = CryptoJS.enc.Utf8.parse(secret);
  var cipherBytes = CryptoJS.enc.Base64.parse(cipherText);

  var decrypted = CryptoJS.AES.decrypt({ ciphertext: cipherBytes }, key, {
    iv: key,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
}

function encryptUrlSearchParams(urlWithParams = '') {
  let [apiEndpoint, searchParamString] = urlWithParams.split('?');
  if (!searchParamString) return urlWithParams;

  return apiEndpoint + '?' + encrypt(searchParamString);
}

groupFareAPI.interceptors.request.use((request) => {
  request.url = encryptUrlSearchParams(request?.url);

  if (request?.data) {
    request.data = encrypt(request.data);
  }

  return request;
});

groupFareAPI.interceptors.response.use((response) => {
  if (response?.data) {
    response.data = decrypt(response.data);
  }

  return response;
});

export default groupFareAPI;
