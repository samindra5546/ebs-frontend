// --- third-party packages ---
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Accordion } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';

// --- local ---
import MenuActionListTable from '../../components/MenuAction/MenuActionListTable';

// Filter-only form: nothing is submitted, so there is never an error to show.
const NO_ERRORS = {};

const MenuActionPage = () => {
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);

  const { control, setValue } = useForm({
    defaultValues: { moduleId: '', subModuleId: '' }
  });
  const moduleId = useWatch({ control, name: 'moduleId' });
  const subModuleId = useWatch({ control, name: 'subModuleId' });

  const { data: { data: modules = [] } = {}, isLoading: moduleLoading } =
    useQuery([`/api/Module/DropdownForModules`]);

  const { data: { data: submodules = [] } = {}, isLoading: submoduleLoading } =
    useQuery(
      [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],
      {
        enabled: !!moduleId
      }
    );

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
        <div className="card-header">
          <h4 className="card-title">Menu List Filter</h4>
        </div>
        <div className="card-body px-4">
          <div className="row">
            <div className="col-xl-6">
              <CommonInputFields
                name="moduleId"
                label="Module Name"
                type="searchableDropdown"
                required
                options={modules ?? []}
                isLoading={moduleLoading}
                onChangeHandler={() => setValue('subModuleId', '')}
                control={control}
                errors={NO_ERRORS}
              />
              <CommonInputFields
                name="subModuleId"
                label="Submodule Name"
                type="searchableDropdown"
                required
                options={submodules ?? []}
                readOnly={!moduleId}
                // React Query v4 reports a disabled query as loading forever.
                isLoading={!!moduleId && submoduleLoading}
                control={control}
                errors={NO_ERRORS}
              />
            </div>
          </div>
        </div>
      </div>

      {!!subModuleId && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Menu Actions</h4>
          </div>
          <div className="card-body px-4">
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
