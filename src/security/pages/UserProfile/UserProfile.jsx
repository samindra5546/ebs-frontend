import React, { Fragment } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import ChangePassword from './ChangePassword';
import TwoFactorAuthentication from './TwoFactorAuthentication';
import UserInfo from './UserInfo';

// change password submit form
const UserProfile = () => {
  return (
    <Fragment>
      <PageTitle activeMenu="User Profile" motherMenu="Profile" />
      <UserInfo />
      <TwoFactorAuthentication />
      <ChangePassword />
    </Fragment>
  );
};

export default UserProfile;
