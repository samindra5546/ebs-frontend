import { Fragment } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import ChangePassword from './ChangePassword';
import TwoFactorAuthentication from './TwoFactorAuthentication';
import UserInfo from './UserInfo';
import UserNotification from './UserNotification';

// change password submit form
const UserProfile = () => {
  const [queryParams, setQueryParams] = useSearchParams();
  const tab = queryParams.get('t') || '';

  const setTab = (key) => {
    setQueryParams((params) => {
      if (!key) {
        params.delete('t');
        return params;
      }

      params.set('t', key);
      return params;
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="User Profile" motherMenu="Profile" />
      <Tabs
        activeKey={tab}
        onSelect={(key) => setTab(key)}
        id="user-profile-tabs"
        className='custom-tab-user-profile mx-2'>
        <Tab eventKey="" title={<h5 className="mb-0">User Info</h5>}>
          <UserInfo />
        </Tab>
        <Tab eventKey="2fa" title={<h5 className="mb-0">Authenticator</h5>}>
          <TwoFactorAuthentication />
        </Tab>
        <Tab
          eventKey="password"
          title={<h5 className="mb-0">Change Password</h5>}>
          <ChangePassword />
        </Tab>
        <Tab
          eventKey="notifications"
          title={<h5 className="mb-0">Notifications</h5>}>
          <UserNotification />
        </Tab>
      </Tabs>
    </Fragment>
  );
};

export default UserProfile;
