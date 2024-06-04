/* global firebase */
self.importScripts(
  'https://www.gstatic.com/firebasejs/10.11.1/firebase-app-compat.js'
);
self.importScripts(
  'https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging-compat.js'
);

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event?.notification?.data?.FCM_MSG?.data || {};
  const searchParams = new URLSearchParams(data).toString();
  const targetUrl = `/handle-push-notification?${searchParams}`;
  event.waitUntil(self.clients.openWindow(targetUrl));
});

// "Default" Firebase configuration (prevents errors)
const defaultConfig = {
  apiKey: true,
  projectId: true,
  messagingSenderId: true,
  appId: true
};

// Initialize Firebase app
firebase.initializeApp(defaultConfig);
firebase.messaging();
