import React, { useEffect, useState } from 'react';

import { Dropdown } from 'react-bootstrap';
import { FaUserAlt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMenuContext } from '../../../context/MenuProvider';
import FcmPushNotification from './FcmPushNotification';
import NotificationToggle from './NotificationToggle';
import ProfileMenu from './ProfileMenu';

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [headerFix, setHeaderFix] = useState(false);

  const {
    // states
    moduleData,
    submoduleData,
    selectedModuleId,
    selectedSubmoduleId,

    // methods
    setSelectedModuleId,
    setSelectedSubmoduleId
  } = useMenuContext() ?? {};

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

  const handleServiceChange = (id) => {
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
              <div className="dashboard_bar text-capitalize">Banani</div>
            </div>
            <FcmPushNotification />
            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center gap-3">
                {/* module selector */}
                <div
                  className="form-group col-md-3 p-0 d-none d-md-block"
                  style={{ width: '200px' }}>
                  <select
                    className="form-select"
                    id="val-modules"
                    name="val-modules"
                    value={selectedModuleId}
                    onChange={(e) => {
                      handleModuleChange(e.target.value);
                    }}>
                    {!moduleData?.length ? (
                      <option value="">No Modules</option>
                    ) : (
                      moduleData?.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* service selector */}
                <div
                  className="form-group col-md-3 p-0 d-none d-md-block"
                  style={{ width: '200px' }}>
                  <select
                    className="form-select"
                    id="val-services"
                    name="val-services"
                    value={selectedSubmoduleId}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    // style={{ height: "2rem", lineHeight: "1rem" }}
                  >
                    {!submoduleData?.length ? (
                      <option value="">No Services</option>
                    ) : (
                      submoduleData?.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* action buttons */}
                <NotificationToggle />

                {/* user profile */}

                <Dropdown as="li" className="nav-item dropdown ">
                  <Dropdown.Toggle
                    className="nav-link i-false c-pointer header-nav-toggle"
                    variant="">
                    <FaUserAlt />
                  </Dropdown.Toggle>
                  <ProfileMenu />
                </Dropdown>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
