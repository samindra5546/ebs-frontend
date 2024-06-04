import axios from 'axios';
import { useEffect, useState } from 'react';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import {
  getFirebaseToken,
  registerOnMessageCallback,
  removeFirebaseServiceWorker
} from '../../../utilities/firebaseFcm';

const notificationServer = axios.create({
  baseURL: import.meta.env.VITE_NOTIFICATION_SERVER,
  headers: {
    'X-Api-Key': import.meta.env.VITE_NOTIFICATION_SERVER_KEY
  }
});

const FcmPushNotification = () => {
  const [shouldGetToken, setShouldGetToken] = useState(false);
  const [shouldGetNotification, setShouldGetNotification] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const paramsObject = {};
  for (const [key, value] of params.entries()) {
    paramsObject[key] = value;
  }

  console.log(paramsObject);

  useEffect(() => {
    Notification.requestPermission().then((permission) => {
      console.log('Permission result: ', permission);
      if (permission === 'granted') {
        setShouldGetToken(true);
      }
    });
  }, []);

  useEffect(() => {
    if (shouldGetToken) {
      getFirebaseToken()
        .then((firebaseToken) => {
          console.log('Firebase token: ', firebaseToken);
          if (firebaseToken) {
            notificationServer
              .post('/api/PushNotification/SubscribeUserDeviceToken', {
                userId: 32,
                deviceToken: firebaseToken,
                isAdminUser: true,
                userRoleId: 5
              })
              .then(() => {
                setShouldGetNotification(true);
              });
          }
        })
        .catch((err) =>
          console.error(
            'An error occured while retrieving firebase token. ',
            err
          )
        );
    }
  }, [shouldGetToken]);

  useEffect(() => {
    if (shouldGetNotification) {
      console.log('Listening for notification');
      registerOnMessageCallback((payload) => {
        console.log('Received foreground message: ', payload);
        notifySuccess(payload);
      });
    }
  }, [shouldGetNotification]);

  const handleSubscription = async () => {
    // const token = await getFirebaseToken();
    // const { status } = await notificationServer.delete(
    //   `/api/PushNotification/Remove/${token}`
    // );
    // if (status !== 200) return;
    const isSuccess = await removeFirebaseServiceWorker();

    if (isSuccess) {
      setShouldGetToken(false);
      setShouldGetNotification(false);
    }
  };

  return (
    <div>
      <div>
        {shouldGetNotification && (
          <button onClick={handleSubscription}>Remove Subscription</button>
        )}
      </div>
    </div>
  );
};

export default FcmPushNotification;
