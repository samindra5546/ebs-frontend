import { initializeApp } from 'firebase/app';
import {
  deleteToken,
  getMessaging,
  getToken,
  onMessage
} from 'firebase/messaging';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseVapidKey =
  import.meta.env.VITE_FIREBASE_VAPID_KEY ||
  'BJ920G56ReLs95_tqV5o1kppdwJfe-r4c1_XVOFE7ZTjdScPAKBzlMzNvHpDze7zyJRWrYLKjvOeAoEDamffRGE';
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyA-cZxGtNP3_v4b0Jak8OC9kNJTvY1bMRI',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'fcm-ota-b2c.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'fcm-ota-b2c',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'fcm-ota-b2c.appspot.com',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '784749007679',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:784749007679:web:9d15566f38a6d0e059f98a',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-WWD2VNJZ3N'
};

// Initialize Firebase
export const firebaseApp = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging and get a reference to the service
const serviceWorkerScope = '/firebase-push-notification-scope';

export const getOrRegisterServiceWorker = async () => {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    const serviceWorker =
      await window.navigator.serviceWorker.getRegistration(serviceWorkerScope);
    if (serviceWorker) return serviceWorker;

    return window.navigator.serviceWorker.register(
      '/firebase-messaging-sw.js',
      {
        scope: serviceWorkerScope
      }
    );
  }
  throw new Error('The browser doesn`t support service worker.');
};

export const getFirebaseToken = async () => {
  const serviceWorkerRegistration = await getOrRegisterServiceWorker();
  while (!serviceWorkerRegistration?.active)
    await new Promise((resolve) => setTimeout(resolve, 1000));

  const firebaseMessaging = getMessaging(firebaseApp);

  return getToken(firebaseMessaging, {
    vapidKey: firebaseVapidKey,
    serviceWorkerRegistration
  });
};

export const removeFirebaseServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (registrations?.length < 1) return;

      const firebaseMessaging = getMessaging(firebaseApp);
      deleteToken(firebaseMessaging);
      for (let registration of registrations) {
        await registration.unregister();
      }

      return true;
    } catch (error) {
      return false;
    }
  }
};

export const registerOnMessageCallback = (callbackFn = () => {}) => {
  const firebaseMessaging = getMessaging(firebaseApp);
  onMessage(firebaseMessaging, callbackFn);
};
