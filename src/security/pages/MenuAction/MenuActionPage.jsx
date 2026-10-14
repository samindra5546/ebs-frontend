// --- third-party packages ---
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Accordion } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import Loading from '@accounting/components/common/Loading';

// --- local ---
import ModuleSubmoduleFields from '../../components/common/ModuleSubmoduleFields';
import MenuActionListTable from '../../components/MenuAction/MenuActionListTable';

const MenuActionPage = () => {
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);

  const { control, setValue } = useForm({
    defaultValues: { moduleId: '', subModuleId: '' }
  });
  const subModuleId = useWatch({ control, name: 'subModuleId' });

  const { data: { data: menuList = [] } = {}, isLoading: menuListLoading } =
    useQuery([`/api/MenuAction/GetMenuList/${subModuleId}`], {
      enabled: !!subModuleId,
      onSuccess: () => {
        setActiveAccordionTabs([]);
      }
    });

  return (
    <div className="menu-action-container">
      <AccPageTitle activeMenu="Menu Action" motherMenu="Role Management" />

      <div className="card">
        <CommonCardHeader title="Menu List Filter" disabledAdd disabledFilter />
        <div className="card-body">
          <div className="row">
            <ModuleSubmoduleFields control={control} setValue={setValue} />
          </div>
        </div>
      </div>

      {!!subModuleId && (
        <div className="card">
          <CommonCardHeader title="Menu Actions" disabledAdd disabledFilter />
          <div className="card-body">
            {menuListLoading ? (
              <Loading />
            ) : (
              <Accordion
                activeKey={activeAccordionTabs}
                onSelect={setActiveAccordionTabs}
                alwaysOpen>
                {menuList && menuList.length > 0 ? (
                  menuList.map((menu) => (
                    <Accordion.Item eventKey={menu.id} key={menu.id}>
                      <Accordion.Header>
                        <p className="m-0">{menu.name}</p>
                      </Accordion.Header>
                      <Accordion.Body>
                        {activeAccordionTabs.includes(menu.id) && (
                          <MenuActionListTable menu={menu} />
                        )}
                      </Accordion.Body>
                    </Accordion.Item>
                  ))
                ) : (
                  <div className="alert alert-warning" role="alert">
                    <p className="m-0 fs-5">No menu available.</p>
                  </div>
                )}
              </Accordion>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuActionPage;
