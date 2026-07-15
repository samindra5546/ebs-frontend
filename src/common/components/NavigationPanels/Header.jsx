import React, { useEffect, useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';
import { useMenuContext } from '../../../context/MenuProvider';
import { useUserContext } from '../../../context/UserProvider';
import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';
import NotificationToggle from './NotificationToggle';
import ProfileMenu from './ProfileMenu';
import { useBranchContext } from '../../../accounting/context/BranchProvider';

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [headerFix, setHeaderFix] = useState(false);

  const {
    // states
    moduleData,
    moduleLoading,
    submoduleData,
    submoduleLoading,
    selectedModuleId,
    selectedSubmoduleId,

    // methods
    setSelectedModuleId,
    setSelectedSubmoduleId
  } = useMenuContext() ?? {};

  const { activeBranch } = useBranchContext();
  const { companyInfo } = useUserContext();
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  useEffect(() => {
    const handleScroll = () => {
      setHeaderFix(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleModuleChange = (id) => {
    navigate('/');
    setSelectedModuleId(id);
  };

  const handleSubmoduleChange = (id) => {
    navigate('/');
    setSelectedSubmoduleId(id);
  };

  return (
    <div
      className={`header ${headerFix || pathname === '/' ? 'is-fixed' : ''}`}>
      <div className="header-content">
        <nav className="navbar navbar-expand">
          <div className="collapse navbar-collapse justify-content-between">
            {/* Branch name — kept in the DOM (visibility toggled, not
                conditionally rendered) so hiding it for single-branch
                companies doesn't reflow/shift the module/submodule/profile
                block to the left; it just occupies the same reserved space
                invisibly. */}
            <div
              className="header-left"
              style={{
                minWidth: 0,
                overflow: 'hidden',
                visibility: isMultiBranch ? 'visible' : 'hidden'
              }}>
              <div
                className="dashboard_bar text-capitalize"
                style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeBranch?.branchName || '...'}
              </div>
            </div>
            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center gap-2">
                {/* Branch currency — hidden on mobile, and (visibility only,
                    same reflow-prevention reasoning as header-left above)
                    when the company isn't multi-branch */}
                <div
                  className="d-none d-md-flex px-2 px-xl-3 align-items-center gap-2"
                  style={{
                    border: '1px solid var(--primary)',
                    borderRadius: '0.625rem',
                    backgroundColor: 'var(--card-bg)',
                    height: '2.5rem',
                    flexShrink: 0,
                    visibility: isMultiBranch ? 'visible' : 'hidden'
                  }}>
                  <span
                    className="d-none d-xl-inline text-start"
                    style={{ whiteSpace: 'nowrap', lineHeight: '1' }}>
                    Branch Currency:
                  </span>
                  <span className="fw-bold fs-3 branch-currency-code">
                    {activeBranch?.currencyCode ?? 'N/A'}
                  </span>
                </div>

                {/* Module selector — hidden on mobile */}
                <div className="d-none d-md-block">
                  <ReactSelectInput
                    className="menu-control"
                    options={moduleData}
                    isLoading={moduleLoading}
                    onChange={handleModuleChange}
                    value={selectedModuleId}
                  />
                </div>

                {/* Submodule selector — hidden on mobile */}
                <div className="d-none d-md-block">
                  <ReactSelectInput
                    className="menu-control"
                    options={submoduleData}
                    isLoading={submoduleLoading}
                    onChange={handleSubmoduleChange}
                    value={selectedSubmoduleId}
                  />
                </div>

                {/* Notification — visible all screen sizes, wired for future use */}
                {/* <NotificationToggle /> */}

                {/* Profile — visible all screen sizes */}
                <ProfileMenu />
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
