import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import adminPanelAPI from '../../../adminPanel/helpers/adminPanelAPI';
import { getFirebaseToken } from '../../../utilities/firebaseFcm';
import {
  getLastFcmTokenSyncDate,
  setLastFcmTokenSyncDate
} from '../../../utilities/localStorage';

const handleTokenSynchronization = async (firebaseToken) => {
  if (!firebaseToken) return false;

  try {
    const today = new Date().toISOString().slice(0, 10);
    const lastSync = getLastFcmTokenSyncDate();
    if (lastSync === `${today}:${firebaseToken}`) return true;

    const { status } = await adminPanelAPI.post('/api/FcmDeviceMapping/Sync', {
      deviceToken: firebaseToken
    });
    if ([200, 201].includes(status)) {
      setLastFcmTokenSyncDate(`${today}:${firebaseToken}`);
      return true;
    }
  } catch (err) {
    console.error('Subscription error: ', err);
  }

  return false;
};

const PushNotificationListener = ({
  liveNotificationEnabled,
  setLiveNotificationEnabled,
  handleNotificationOnClickAsync,
  handleNewPushNotification
}) => {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const { pathname } = useLocation();

  useEffect(() => {
    Notification.requestPermission().then((permission) => {
      setLiveNotificationEnabled(permission === 'granted');
    });
  }, []);

  useEffect(() => {
    if (liveNotificationEnabled) {
      getFirebaseToken().then((firebaseToken) => {
        handleTokenSynchronization(firebaseToken).then((enableSubscription) =>
          setIsSubscribed(enableSubscription)
        );
      });
    }
  }, [liveNotificationEnabled]);

  const serviceWorkerMessageHandler = (event) => {
    if (event?.data?.type === 'push-notification') {
      handleNewPushNotification(event?.data?.payload?.data);
    }
  };

  useEffect(() => {
    if (!isSubscribed || !('serviceWorker' in navigator)) return;

    navigator?.serviceWorker?.addEventListener(
      'message',
      serviceWorkerMessageHandler
    );

    return () =>
      navigator?.serviceWorker?.removeEventListener(
        'message',
        serviceWorkerMessageHandler
      );
  }, [isSubscribed]);

  useEffect(() => {
    if (pathname === '/') {
      const notificationBase64 = searchParams.get('pnBgClick');
      if (notificationBase64) {
        setSearchParams();
        try {
          const decodedData = JSON.parse(atob(notificationBase64));
          console.info('Background Notification: ', decodedData);
          handleNotificationOnClickAsync(decodedData);
        } catch (error) {
          console.error('Failed to decode and parse notification data:', error);
        }
      }
    }
  }, []);
};

export default PushNotificationListener;
