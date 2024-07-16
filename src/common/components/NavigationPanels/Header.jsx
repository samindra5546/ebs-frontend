import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import { useMenuContext } from '../../../context/MenuProvider';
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
              <div className="dashboard_bar text-capitalize">Banani</div>
            </div>
            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center gap-3">
                {/* module selector */}
                <MenuControlSelector
                  selectOptions={moduleData}
                  selectedValue={selectedModuleId}
                  handleValueChange={handleModuleChange}
                />

                {/* service selector */}
                <MenuControlSelector
                  selectOptions={submoduleData}
                  selectedValue={selectedSubmoduleId}
                  handleValueChange={handleSubmoduleChange}
                />

                {/* action buttons */}
                <NotificationToggle />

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

const MenuControlSelector = ({
  selectOptions = [],
  handleValueChange = () => {},
  selectedValue
}) => {
  const selectedOption = useMemo(
    () => selectOptions.find((o) => o?.id === Number(selectedValue)) || null,
    [selectOptions, selectedValue]
  );

  const handleChange = useCallback(
    (value) => handleValueChange(value?.id ?? null),
    [handleValueChange]
  );

  return (
    <Select
      className="menu-control"
      menuShouldScrollIntoView
      options={selectOptions}
      getOptionLabel={(option) => option?.name ?? ''}
      getOptionValue={(option) => option?.id ?? ''}
      classNamePrefix="select"
      placeholder="--- Select ---"
      onChange={handleChange}
      value={selectedOption}
    />
  );
};

export default Header;
