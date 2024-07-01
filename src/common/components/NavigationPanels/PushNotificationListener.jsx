import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUserContext } from '../../../context/UserProvider';
import flightAPI from '../../../flight/helpers/flightAPI';
import {
  getFirebaseToken,
  registerOnMessageCallback
} from '../../../utilities/firebaseFcm';

const PushNotificationListener = ({
  handleNotificationOnClickAsync = () => {},
  handleNewNotificationInsert = () => {}
}) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const { pathname } = useLocation();
  const { userData } = useUserContext();

  useEffect(() => {
    Notification.requestPermission().then((permission) => {
      setHasPermission(permission === 'granted');
    });
  }, []);

  useEffect(() => {
    if (hasPermission) {
      getFirebaseToken()
        .then((firebaseToken) => {
          if (firebaseToken && userData?.id) {
            flightAPI
              .post('/api/FcmDeviceMapping/Sync', {
                deviceToken: firebaseToken
              })
              .then(() => setIsSubscribed(true))
              .catch((err) => console.error('Subscription error: ', err));
          }
        })
        .catch((err) => console.error('Firebase token error: ', err));
    }
  }, [hasPermission, userData?.id]);

  useEffect(() => {
    if (isSubscribed) {
      registerOnMessageCallback((payload) => {
        const { data = {} } = payload || {};
        if (data?.pushNotificationType && data?.bookingId) {
          console.info('Foreground Notification: ', data);
          handleNewNotificationInsert(data);
          toast.success(
            <div>
              <strong>{data?.pushNotificationTypeName}.</strong>
              <br />
              <small>{data?.message}</small>
            </div>,
            {
              onClick: () => handleNotificationOnClickAsync(data)
            }
          );
        }
      });
    }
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

  return (
    !hasPermission && (
      <small className="text-warning">
        To enable push notifications, please{' '}
        <a
          href="https://support.google.com/chrome/answer/3220216?co=GENIE.Platform%3DDesktop&hl=en"
          target="_blank"
          rel="noreferrer"
          className="text-accent">
          follow this instructions
        </a>
        .
      </small>
    )
  );
};

export default PushNotificationListener;
