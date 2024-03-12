import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { useNavigate } from 'react-router-dom';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonTable from '../../components/common/CommonTable';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

const CompaniesCommonGL = () => {
  const navigate = useNavigate();
  const { COMP_COM_GL, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleAddBtn = () => {
    navigate(`create`);
  };

  const handleEdit = () => console.log('edit');
  const handleDelete = () => console.log('delete');

  const headings = [
    { label: 'Particular Name', className: '', key: 'particularName' },
    {
      label: 'Account Name',
      className: '',
      key: 'accName'
    },
    { label: 'Account Number', className: '', key: 'accountNo' },
    { label: 'Parent Account', className: '', key: 'parentAccName' }
  ];

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  // Get all voucher particular GL map list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_ALL_MAPPING_API + `PageNumber=${page}&PageSize=${size}`,
    searchValues
  );

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={COMP_COM_GL} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher Particular With GL Map'}
              disabledFilter
              handleAdd={handleAddBtn}
              enableExport={false}
              // setSearchLayout={setSearchLayout}
              // searchlayout={searchLayout}
              refetch={refetch}
            />

            <div className="card-body">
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
                isActionSticky
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompaniesCommonGL;

