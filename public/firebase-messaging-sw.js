/* global firebase */
self?.importScripts(
  'https://www.gstatic.com/firebasejs/10.11.1/firebase-app-compat.js'
);
self?.importScripts(
  'https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging-compat.js'
);

self?.addEventListener('notificationclick', (event) => {
  try {
    event?.notification?.close();
    const notificationData = event?.notification?.data?.FCM_MSG?.data || {};
    const notificationDataAsParams = new URLSearchParams(notificationData);
    const targetUrl = `/?pnAction=pnBgClick&${notificationDataAsParams.toString()}`;
    event?.waitUntil(self?.clients?.openWindow(targetUrl));
  } catch (error) {
    console.error('Error handling notification click:', error);
  }
});

// "Default" Firebase configuration (prevents errors)
const defaultConfig = {
  apiKey: true,
  projectId: true,
  messagingSenderId: true,
  appId: true
};

// Initialize Firebase app
firebase?.initializeApp(defaultConfig);
firebase?.messaging();
