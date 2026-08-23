import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

import RoleWiseAccess from './RoleWiseAccess';
import UserWiseAccess from './UserWiseAccess';
import VoucherTypeWiseAccess from './VoucherTypeWiseAccess';

/**
 * Voucher Access Control - the redesign of VoucherTypeWiseGLMapping.
 *
 * The old page did all three cuts of the same mapping (voucher type, role,
 * user) in one table and one modal, which is why it needed three multi-selects
 * side by side. Here each cut is its own tab with its own list, form and
 * request, so a tab only ever deals with the entity it is named after.
 *
 * This shell owns nothing but the page chrome and which tab is open - every
 * tab fetches and mutates on its own, so switching tabs cannot leave one tab's
 * filter or selection applied to another's data.
 */

export const ACCESS_TABS = {
  VOUCHER_TYPE: 'voucher-type-wise',
  ROLE: 'role-wise',
  USER: 'user-wise'
};

const VoucherAccessControl = () => {
  const { CONFIG_TITLE_TXT, VOUCHER_ACCESS_CONTROL } = BREADCRUMB_TEXT.glModule;

  const { hasViewPermission } = useAccessPermission();

  const [activeTab, setActiveTab] = useState(ACCESS_TABS.VOUCHER_TYPE);

  return (
    <>
      <AccPageTitle
        activeMenu={VOUCHER_ACCESS_CONTROL}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={VOUCHER_ACCESS_CONTROL}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              {hasViewPermission ? (
                <Tabs
                  id="voucher-access-control-tabs"
                  activeKey={activeTab}
                  onSelect={(key) => setActiveTab(key)}
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}>
                  <Tab
                    eventKey={ACCESS_TABS.VOUCHER_TYPE}
                    title="Voucher Type Wise">
                    {/* Mounted only while selected: each tab runs its own
                        query, and keeping the hidden ones mounted would fire
                        three list requests on every visit to the page. */}
                    {activeTab === ACCESS_TABS.VOUCHER_TYPE && (
                      <VoucherTypeWiseAccess />
                    )}
                  </Tab>

                  <Tab eventKey={ACCESS_TABS.ROLE} title="Role Wise">
                    {activeTab === ACCESS_TABS.ROLE && <RoleWiseAccess />}
                  </Tab>

                  <Tab eventKey={ACCESS_TABS.USER} title="User Wise">
                    {activeTab === ACCESS_TABS.USER && <UserWiseAccess />}
                  </Tab>
                </Tabs>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VoucherAccessControl;
