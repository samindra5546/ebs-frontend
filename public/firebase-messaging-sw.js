self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

/* global firebase */
self?.importScripts(
  'https://www.gstatic.com/firebasejs/10.11.1/firebase-app-compat.js'
);
self?.importScripts(
  'https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging-compat.js'
);

// Notification click handling
self?.addEventListener('notificationclick', (event) => {
  try {
    event?.notification?.close();
    const notificationData = event?.notification?.data?.FCM_MSG?.data;
    if (notificationData && typeof notificationData === 'object') {
      const targetUrl = `/?pnBgClick=${btoa(JSON.stringify(notificationData))}`;
      event?.waitUntil(self?.clients?.openWindow(targetUrl));
    }
  } catch (error) {
    console.error('Error handling notification click:', error);
  }
});

// Push event handling
self.addEventListener('push', (event) => {
  try {
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: 'push-notification',
            payload: event.data?.json()
          });
        });
      });
  } catch (error) {
    console.error('Error handling push event:', error);
  }
});

// "Default" Firebase configuration (prevents errors)
const defaultConfig = {
  apiKey: true,
  projectId: true,
  messagingSenderId: true,
  appId: true
};

// Initialize Firebase app and messaging
firebase?.initializeApp(defaultConfig);
firebase?.messaging();
