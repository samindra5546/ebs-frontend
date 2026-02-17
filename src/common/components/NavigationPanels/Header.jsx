import React, { useEffect, useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';
import { useMenuContext } from '../../../context/MenuProvider';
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

  const { activeBranch, isMultiBranchModule } = useBranchContext();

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
            <div className="header-left">
              <div className="dashboard_bar text-capitalize">
                <span style={{ color: pathname === '/' ? '#fff' : undefined }}>
                  {/* {isMultiBranchModule ? activeBranch?.branchName : '...'} */}
                  {activeBranch?.branchName || '...'}
                </span>
              </div>
            </div>
            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center gap-3">
                {/* {isMultiBranchModule && activeBranch?.branchName && ( */}
                <div
                  className="px-4 d-flex align-items-center gap-3"
                  style={{
                    border: '1px solid var(--primary)',
                    borderRadius: '0.625rem',
                    backgroundColor: '#fff',
                    height: '2.5rem'
                  }}>
                  <span
                    className="text-start"
                    style={{
                      wordWrap: 'break-word',
                      overflowWrap: 'break-word',
                      whiteSpace: 'normal',
                      lineHeight: '1'
                    }}>
                    Branch Currency:
                  </span>
                  <span className="fw-bold fs-3 text-primary">
                    {activeBranch?.currencyCode ?? 'N/A'}
                  </span>
                </div>
                {/* )} */}

                {/* module selector */}
                <ReactSelectInput
                  className="menu-control"
                  options={moduleData}
                  isLoading={moduleLoading}
                  onChange={handleModuleChange}
                  value={
                    !isNaN(selectedModuleId) ? Number(selectedModuleId) : null
                  }
                />

                {/* service selector */}
                <ReactSelectInput
                  className="menu-control"
                  options={submoduleData}
                  isLoading={submoduleLoading}
                  onChange={handleSubmoduleChange}
                  value={
                    !isNaN(selectedSubmoduleId)
                      ? Number(selectedSubmoduleId)
                      : null
                  }
                />

                {/* action buttons */}
                {/* <NotificationToggle /> */}

                {/* user profile */}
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
