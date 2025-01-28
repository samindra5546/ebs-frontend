import React, { useState } from 'react';
import { ListGroupItem } from 'react-bootstrap';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const NotificationItem = ({
  notificationData = {},
  handleNotificationReadAsync = async () => {},
  handleNotificationOnClickAsync = async () => {}
}) => {
  const [readMutationLoading, setReadMutationLoading] = useState(false);

  const handleNotificationReadAction = async (event) => {
    try {
      event?.stopPropagation();
      setReadMutationLoading(true);
      await handleNotificationReadAsync(notificationData?.id);
    } catch (err) {
      console.log(err);
    } finally {
      setReadMutationLoading(false);
    }
  };

  const handleNotificationOnClickAction = async () => {
    try {
      setReadMutationLoading(true);
      await handleNotificationOnClickAsync(notificationData);
    } catch (err) {
      console.log(err);
    } finally {
      setReadMutationLoading(false);
    }
  };

  return (
    <ListGroupItem
      action
      as="div"
      disabled={readMutationLoading}
      onClick={handleNotificationOnClickAction}
      className="notification_item">
      <div className="notification_type_header">
        <p className="notification_type_name">
          {convertToTitleCase(notificationData?.pushNotificationTypeName)}
        </p>
      </div>
      <p className="notification_body">{notificationData?.message}</p>
      <div className="notification_footer">
        <div className="notification_time">
          <i className="material-icons time_icon">schedule</i>
          {prettyDateTime(notificationData?.sendTime)}
        </div>

        <button
          className="notification_action_btn"
          disabled={readMutationLoading}
          onClick={handleNotificationReadAction}>
          <span>{readMutationLoading ? 'Pending...' : 'Mark as read'}</span>
        </button>
      </div>
    </ListGroupItem>
  );
};

export default NotificationItem;
