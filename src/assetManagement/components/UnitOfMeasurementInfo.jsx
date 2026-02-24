import React, { useState } from 'react';
// import PageTitle from '../../flight/components/SharedLayouts';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import CommonTable from '../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import { MdModeEditOutline, MdClose, MdDelete } from 'react-icons/md';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import { notifySuccess } from '../../flight/components/SharedLayouts/Toaster';

//CRUD HOOKS
import { API } from '../api/endPoint';
import useIsSearching from '../hooks/useIsSearching';
import useDelete from '../hooks/use-delete';
import useGET from '../hooks/use-get.hook';

import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { useNavigate } from 'react-router-dom';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';

const UnitOfMeasurementInfo = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { UNIT_OF_MEASUREMENT_LIST, MOTHER_MENU, UNIT_OF_MEASUREMENT_INFO } =
    BREADCRUMB_TEXT.unitOfMeasurement;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const navigate = useNavigate();

  const headings = [
    { label: 'Name', className: '', key: 'name' },
    {
      label: 'Description',
      className: '',
      key: 'description'
    },
    {
      label: 'Status',
      className: 'w-20 text-center',
      key: 'status',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];

  const handleEdit = async (data) => {
    navigate(`update`, { state: { data, mode: 'update' } });
  };

  const handleAddBtn = () => {
    navigate(`create`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const searchFields = [
    {
      label: 'Unit Of Measurement Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Unit Of Measurement Name'
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Check Status',
      type: 'status'
    }
  ];

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  //Delete Unit Of Measurement
  const unitOfMeasurementEndPoint = API.DEL_UNIT_OF_MEASUREMENT;
  const { mutate: deleteUnitOfMeasurement, isLoading: Loading } = useDelete(
    unitOfMeasurementEndPoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteUnitOfMeasurement(id);
        }
      });
    }
  };

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all Unit Of Measurement list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.UNIT_OF_MEASUREMENT_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={UNIT_OF_MEASUREMENT_INFO}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={UNIT_OF_MEASUREMENT_LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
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

export default UnitOfMeasurementInfo;

