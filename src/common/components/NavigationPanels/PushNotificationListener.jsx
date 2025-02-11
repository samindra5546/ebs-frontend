import { useEffect, useState } from 'react';
import { Accordion, Modal } from 'react-bootstrap';
import { useLocation, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import adminPanelAPI from '../../../adminPanel/helpers/adminPanelAPI';
import { getNotificationToastType } from '../../../constants/notificationVariables';
import { getFirebaseToken } from '../../../utilities/firebaseFcm';
import {
  getLastFcmTokenSyncDate,
  setLastFcmTokenSyncDate
} from '../../../utilities/localStorage';

const handleTokenSynchronization = async () => {
  try {
    const firebaseToken = await getFirebaseToken();
    if (!firebaseToken) return false;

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
  handleNotificationOnClickAsync,
  handleNewPushNotification
}) => {
  const [liveNotificationEnabled, setLiveNotificationEnabled] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  const handler = (event) => {
    if (event?.data?.type !== 'push-notification') return;

    const pnDto = event.data.payload;
    handleNewPushNotification(pnDto);

    if (!pnDto?.message) return;

    toast(
      <div>
        {pnDto?.pushNotificationTypeName && (
          <>
            <strong>{pnDto.pushNotificationTypeName}.</strong>
            <br />
          </>
        )}
        <small>{pnDto.message}</small>
      </div>,
      {
        position: 'bottom-right',
        type: getNotificationToastType(pnDto?.pushNotificationType),
        onClick: () => void handleNotificationOnClickAsync(pnDto)
      }
    );
  };

  useEffect(() => {
    Notification.requestPermission().then((permission) =>
      setLiveNotificationEnabled(permission === 'granted')
    );
  }, []);

  useEffect(() => {
    if (liveNotificationEnabled) {
      handleTokenSynchronization().then(setIsSubscribed);
    }
  }, [liveNotificationEnabled]);

  useEffect(() => {
    if (!isSubscribed || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker.addEventListener('message', handler);
    return () =>
      navigator.serviceWorker.removeEventListener('message', handler);
  }, [isSubscribed]);

  useEffect(() => {
    if (pathname === '/') {
      const notificationBase64 = searchParams.get('pnBgClick');
      if (notificationBase64) {
        setSearchParams();
        try {
          handleNotificationOnClickAsync(JSON.parse(atob(notificationBase64)));
        } catch (error) {
          console.error('Failed to decode and parse notification data:', error);
        }
      }
    }
  }, []);

  if (liveNotificationEnabled === null || liveNotificationEnabled === true)
    return;

  return (
    <Modal show backdrop="static">
      <Modal.Body className="text-center p-4">
        <h5 className="fw-bold">Notification Permission Required!</h5>
        <p className="text-muted">
          You must enable notifications in your browser settings to use the
          system.
        </p>
        <div className="text-start">
          <h6 className="fw-semibold mb-2">
            Instructions based on your browser:
          </h6>
          <Accordion>
            <Accordion.Item eventKey="0" className="mb-2">
              <Accordion.Header>Google Chrome</Accordion.Header>
              <Accordion.Body>
                <ol className="ps-3">
                  <li>Click the padlock icon (🔒) in the address bar.</li>
                  <li>
                    Locate &quot;Notifications&quot; in the dropdown menu.
                  </li>
                  <li>Toggle the switch to enable notifications.</li>
                  <li>Refresh the page to apply changes.</li>
                </ol>
                <a
                  href="https://support.google.com/chrome/answer/3220216"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="d-block mt-2 fw-semibold text-primary">
                  📖 View official instructions
                </a>
              </Accordion.Body>
            </Accordion.Item>

            <Accordion.Item eventKey="1" className="mb-2">
              <Accordion.Header>Mozilla Firefox</Accordion.Header>
              <Accordion.Body>
                <ol className="ps-3">
                  <li>Click the padlock icon (🔒) in the address bar.</li>
                  <li>
                    Click the arrow symbol (&gt;) beside &quot;Connection
                    status.&quot;
                  </li>
                  <li>
                    Select &quot;More Information,&quot; then go to the
                    &quot;Permissions&quot; tab.
                  </li>
                  <li>
                    Under &quot;Send Notifications,&quot; uncheck &quot;Use
                    Default&quot; and select &quot;Allow.&quot;
                  </li>
                </ol>
                <a
                  href="https://support.mozilla.org/en-US/kb/push-notifications-firefox"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="d-block mt-2 fw-semibold text-primary">
                  📖 View official instructions
                </a>
              </Accordion.Body>
            </Accordion.Item>

            <Accordion.Item eventKey="2" className="mb-2">
              <Accordion.Header>Microsoft Edge</Accordion.Header>
              <Accordion.Body>
                <ol className="ps-3">
                  <li>Click the padlock icon (🔒) in the address bar.</li>
                  <li>
                    Under &quot;Permissions for this site,&quot; find
                    &quot;Notifications.&quot;
                  </li>
                  <li>Choose &quot;Allow&quot; from the dropdown menu.</li>
                  <li>Refresh the page to apply changes.</li>
                </ol>
                <a
                  href="https://support.microsoft.com/en-us/microsoft-edge/manage-website-notifications-in-microsoft-edge-0c555609-5bf2-479d-a59d-fb30a0b80b2b"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="d-block mt-2 fw-semibold text-primary">
                  📖 View official instructions
                </a>
              </Accordion.Body>
            </Accordion.Item>

            <Accordion.Item eventKey="3" className="mb-2">
              <Accordion.Header>Safari</Accordion.Header>
              <Accordion.Body>
                <ol className="ps-3">
                  <li>
                    Click &quot;Safari&quot; in the menu bar, then select
                    &quot;Preferences.&quot;
                  </li>
                  <li>
                    Click the &quot;Websites&quot; tab, then select
                    &quot;Notifications.&quot;
                  </li>
                  <li>
                    Locate the website and set its notification preference to
                    &quot;Allow.&quot;
                  </li>
                </ol>
                <a
                  href="https://support.apple.com/guide/safari/manage-website-notifications-sfri40734/mac"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="d-block mt-2 fw-semibold text-primary">
                  📖 View official instructions
                </a>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default PushNotificationListener;
