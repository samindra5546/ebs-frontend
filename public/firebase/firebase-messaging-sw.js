self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

/* global firebase */
self?.importScripts('/firebase/firebase-app-compat.js');
self?.importScripts('/firebase/firebase-messaging-compat.js');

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
self.addEventListener('push', async (event) => {
  try {
    const fcmEventData = event.data?.json();
    const notificationData = fcmEventData?.data;
    if (!notificationData) return;

    const clients = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    const sentClientIds = new Set();
    for (const client of clients) {
      try {
        if (client?.id && !sentClientIds.has(client.id)) {
          sentClientIds.add(client.id);

          switch (notificationData?.pushNotificationType?.toString()) {
            case '144451':
              client.postMessage({ type: 'remove-active-session' });
              break;

            case '144452':
              client.postMessage({ type: 'update-user-profile' });
              break;

            default:
              client.postMessage({
                type: 'push-notification',
                payload: notificationData
              });
              break;
          }
        }
      } catch (clientError) {
        console.error(
          `Error sending message to client ${client?.id}:`,
          clientError
        );
      }
    }

    if (!clients?.length) {
      if (notificationData?.pushNotificationType == '144451') {
        const cache = await caches.open('auth-event-cache');
        await cache.put('remove-active-session', new Response('true'));
      }
    }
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
