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
  'BIkWn6pegTaK9Ccptg7_9EVR0Ajuja8J54Cx2hR91T40owPR4AVk1Yvoe07WorIHCWethw4ePTo6WvP3lFKvOao';
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyCWTGTLjiL_4_L53gkK4_J9OtbJ9eBLeGU',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'firsttripstageserver.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'firsttripstageserver',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'firsttripstageserver.appspot.com',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '46608909450',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:46608909450:web:2005ddad9c31333a985973',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-V9VW3912JL'
};

// Initialize Firebase
export const firebaseApp = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging and get a reference to the service
const serviceWorkerScope = '/firebase/push-notification-scope';

export const getOrRegisterServiceWorker = async () => {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    const serviceWorker =
      await window.navigator.serviceWorker.getRegistration(serviceWorkerScope);

    if (serviceWorker) {
      serviceWorker.update();
      return serviceWorker;
    }

    return window.navigator.serviceWorker.register(
      '/firebase/firebase-messaging-sw.js',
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

  return getToken(getMessaging(firebaseApp), {
    vapidKey: firebaseVapidKey,
    serviceWorkerRegistration
  });
};

export const removeFirebaseServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (registrations?.length < 1) return;

      deleteToken(getMessaging(firebaseApp));
      for (let registration of registrations) {
        await registration.unregister();
      }

      return true;
    } catch (_) {
      return false;
    }
  }
};

export const registerOnMessageCallback = (callbackFn = () => {}) => {
  try {
    return onMessage(getMessaging(firebaseApp), callbackFn);
  } catch (error) {
    console.error('Failed to register onMessage callback', error);
  }
};
