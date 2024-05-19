import React, { Fragment, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { useQuery } from '@tanstack/react-query';
import CheckBoxInputController from '../../../common/components/FormComponents/CheckBoxInputController';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

const MenuActionPermissionPage = () => {
  const [moduleId, setModuleId] = useState('');
  const [roleId, setRoleId] = useState('');
  const [submoduleId, setSubmoduleId] = useState('');

  const { control } = useForm();

  const { data: { data: roles = [] } = {} } = useQuery(
    [`/api/Role/DropdownForRoles`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  //getting modules
  const { data: { data: modules = [] } = {} } = useQuery(
    [`/api/Module/DropdownForModules`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  //getting Services
  const { data: { data: services = [] } = {} } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],

    {
      cacheTime: 0,
      enabled: !!moduleId,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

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

  const crudNames = [
    {
      id: 1,
      name: 'Congigure Quality Settings'
    },
    {
      id: 2,
      name: 'Update Query And Other Staff'
    },
    {
      id: 3,
      name: 'View Important Contacts'
    },
    {
      id: 4,
      name: 'Edit And Delete Evaluations'
    },
    {
      id: 5,
      name: 'Congigure Quality Settings'
    },
    {
      id: 6,
      name: 'Update Query And Other Staff'
    },
    {
      id: 7,
      name: 'View Important Contacts'
    },
    {
      id: 8,
      name: 'Edit And Delete Evaluations'
    }
  ];

  return (
    <div>
      <PageTitle
        activeMenu={'Menu Action Permission'}
        motherMenu={'Role Management'}
      />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu Search</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <form className="form-valide" action="#" method="post">
              <div className="row">
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-roleId">
                      Role Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <select
                        className="form-select"
                        id="val-roleId"
                        name="val-roleId"
                        // {...register("roleId")}
                        onChange={(e) => {
                          setRoleId(e.target.value);
                        }}
                        value={roleId}>
                        <option value={''} hidden>
                          Please select role
                        </option>
                        {roles?.map(({ name, id }) => (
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
                      htmlFor="val-moduleId">
                      Module Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <select
                        className="form-select"
                        id="val-moduleId"
                        name="val-moduleId"
                        // {...register("moduleId")}
                        onChange={(e) => {
                          setModuleId(e.target.value);
                          setSubmoduleId('');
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
                      htmlFor="val-serviceId">
                      Submodule Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <select
                        value={submoduleId}
                        className=" form-select"
                        id="val-serviceId"
                        name="val-serviceId"
                        // {...register("serviceId")}
                        onChange={(e) => setSubmoduleId(e.target.value)}>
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
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu Action Permission</h4>
        </div>

        <div className="card-body py-4 mx-1">
          {menuStatic?.map((menu, index, { length }) => (
            <Fragment key={menu.menuId}>
              <div className="row mb-3">
                <div className="d-flex align-items-start justify-content-between py-1 pb-2">
                  <h4 className="fw-bold mx-0">{menu?.menuName}</h4>
                  <div className="d-flex justify-content-end align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm px-2 btn-primary py-3 h-auto">
                      Check All
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm px-2 btn-primary py-3 h-auto">
                      Un-check All
                    </button>
                  </div>
                </div>

                {crudNames.map((item) => (
                  <div key={item?.id} className="col-xl-3">
                    <CheckBoxInputController
                      control={control}
                      name={item?.id + 'dd' + menu?.menuName}
                      activeText={item?.name}
                    />
                  </div>
                ))}
              </div>
              {index !== length - 1 && <hr className="l-bg my-4" />}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MenuActionPermissionPage;
