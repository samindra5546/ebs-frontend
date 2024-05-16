import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Accordion } from 'react-bootstrap';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';

const MenuActionPage = () => {
  const [moduleId, setModuleId] = useState('');
  const [subModuleId, setSubModuleId] = useState('');
  const [parentMenuId, setParentMenuId] = useState('');
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);

  const { data: { data: modules = [] } = {} } = useQuery([
    `/api/Module/DropdownForModules`
  ]);

  const { data: { data: services = [] } = {} } = useQuery([
    `/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`,
    moduleId
  ]);

  const menuStatic = [
    {
      menuId: 62,
      roleId: 1,
      menuName: 'Airline',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 10210,
      roleId: 1,
      menuName: 'B2C Service',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 60236,
      roleId: 1,
      menuName: 'Blogs',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 10240,
      roleId: 1,
      menuName: 'Common Supplier',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 63,
      roleId: 1,
      menuName: 'Country',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 175,
      roleId: 1,
      menuName: 'Dashboard',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 149,
      roleId: 1,
      menuName: 'Email Template',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70245,
      roleId: 1,
      menuName: 'General Config',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 10208,
      roleId: 1,
      menuName: 'Hero Banner',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 10212,
      roleId: 1,
      menuName: 'Hot Deals',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70300,
      roleId: 1,
      menuName: 'Manual Refund',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 83,
      roleId: 1,
      menuName: 'Payment Method',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 60270,
      roleId: 1,
      menuName: 'Payment Received',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70235,
      roleId: 1,
      menuName: 'Payment Received All',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70233,
      roleId: 1,
      menuName: 'Payment Summary',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70234,
      roleId: 1,
      menuName: 'Payment Transaction',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 152,
      roleId: 1,
      menuName: 'Push Notification',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70302,
      roleId: 1,
      menuName: 'Refund Details',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 10213,
      roleId: 1,
      menuName: 'Special Offers',
      isView: true,
      totalCount: 20
    },
    {
      menuId: 70299,
      roleId: 1,
      menuName: 'To be Refund',
      isView: true,
      totalCount: 20
    }
  ];

  return (
    <div>
      <PageTitle activeMenu="Menu" motherMenu="Role Management" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu List Filter</h4>
        </div>
        <div className="card-body px-4">
          <div className="row">
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-moduleId">
                  Module Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-moduleId"
                    name="val-moduleId"
                    onChange={(e) => {
                      setModuleId(e.target.value);
                      setSubModuleId('');
                    }}
                    value={moduleId}>
                    <option value={''} hidden>
                      Please select module
                    </option>
                    {modules?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-subModuleId">
                  Submodule Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className=" form-select"
                    id="val-subModuleId"
                    name="val-subModuleId"
                    onChange={(e) => setSubModuleId(e.target.value)}
                    value={subModuleId}
                    disabled={!moduleId}>
                    <option value={''} hidden>
                      Please select service
                    </option>
                    {services?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-subModuleId">
                  Parent Menu Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className=" form-select"
                    id="val-subModuleId"
                    name="val-subModuleId"
                    onChange={(e) => setParentMenuId(e.target.value)}
                    value={parentMenuId}
                    disabled={!subModuleId}>
                    <option value={''} hidden>
                      Please select service
                    </option>
                    {/* {services?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))} */}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu Actions</h4>
        </div>
        <div className="card-body px-4">
          <Accordion
            activeKey={activeAccordionTabs}
            onSelect={setActiveAccordionTabs}
            alwaysOpen>
            {menuStatic?.length ? (
              menuStatic?.map((menu) => {
                return (
                  <Accordion.Item eventKey={menu?.menuId} key={menu?.menuId}>
                    <Accordion.Header>
                      <p className="m-0">{menu?.menuName}</p>
                    </Accordion.Header>
                    <Accordion.Body>
                      <div className="log-accordion-body">
                        <div className="log-copy-container">
                          <button className="btn btn-primary">
                            <i className="fa-solid fa-copy me-2"></i> Add Action
                          </button>
                        </div>
                        <p>{JSON.stringify(menu)}</p>
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>
                );
              })
            ) : (
              <div className="alert alert-warning" role="alert">
                <p className="m-0 fs-5">No logs found.</p>
              </div>
            )}
          </Accordion>
        </div>
      </div>
    </div>
  );
};

export default MenuActionPage;
