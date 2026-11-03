// --- third-party packages ---
import { Fragment, Suspense } from 'react';
import { lazy } from '@loadable/component';
import { Tab, Tabs } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';

// --- local ---
// Imported eagerly, not lazily: it is the tab every visit opens on.
import ChangePassword from './ChangePassword';
import ProfileHeader from './ProfileHeader';
// 2026-11-03 (user decision): User Info tab hidden - the profile header shows
// name, role and email now. Uncomment with its tabConfig entry to restore.
// import UserInfo from './UserInfo';

const TwoFactorAuthentication = lazy(() => import('./TwoFactorAuthentication'));
const UserNotification = lazy(() => import('./UserNotification'));

// The tab shown when the URL has no (or an unknown) `?t=`.
const DEFAULT_TAB = 'password';

const tabConfig = [
  // 2026-11-03 (user decision): hidden, and Change Password moved first in
  // its place - the profile header above the tabs already shows this.
  // {
  //   key: '',
  //   title: 'User Info',
  //   component: UserInfo
  // },
  {
    key: 'password',
    title: 'Change Password',
    component: ChangePassword
  },
  {
    key: '2fa',
    title: 'Authenticator',
    component: TwoFactorAuthentication
  }
  // {
  //   key: 'notifications',
  //   title: 'Notifications',
  //   component: UserNotification
  // }
];

const UserProfile = () => {
  const [queryParams, setQueryParams] = useSearchParams();
  const requestedTab = queryParams.get('t');
  const tab = tabConfig.some(({ key }) => key === requestedTab)
    ? requestedTab
    : DEFAULT_TAB;

  const setTab = (key) => {
    setQueryParams((params) => {
      if (!key || key === DEFAULT_TAB) {
        params.delete('t');
        return params;
      }
      params.set('t', key);
      return params;
    });
  };

  return (
    <Fragment>
      <AccPageTitle activeMenu="User Profile" motherMenu="Profile" />
      <ProfileHeader />
      <Tabs
        activeKey={tab}
        onSelect={setTab}
        id="user-profile-tabs"
        className="custom-tab-user-profile mx-2"
        mountOnEnter
        unmountOnExit>
        {tabConfig.map(({ key, title, component: Component }) => (
          <Tab
            key={key}
            eventKey={key}
            title={<h5 className="mb-0">{title}</h5>}>
            <Suspense fallback={<SuspenseFallback />}>
              {tab === key && <Component />}
            </Suspense>
          </Tab>
        ))}
      </Tabs>
    </Fragment>
  );
};

const SuspenseFallback = () => (
  <div className="card">
    <div className="card-body">
      <Loading />
    </div>
  </div>
);

export default UserProfile;
