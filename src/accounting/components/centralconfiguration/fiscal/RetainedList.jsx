import React, { useState } from 'react';
import CommonModal from '../../common/CommonModal';
import CommonTable from '../../common/CommonTable';
import CommonFormLayout from '../../common/CommonFormLayout';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { SearchLoader } from '../../../assets';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import useAccessPermission from '../../../hooks/useAccessPermission';

const RetainedList = ({ tableData, show, setShow }) => {
  const hasRetainedGlPermission = useAccessPermission(
    AccountingComponentCode.RetainedGL
  );

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const onClose = () => {
    setShow(false);
  };

  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllRetaindedGL +
      `?FinancialYearId=${tableData?.id}&PageNumber=${page}&PageSize=${size}`,
    null,
    tableData?.id && hasRetainedGlPermission ? true : false
  );

  const headings = [
    { label: 'Financial Name', className: 'w-25', key: 'financialYearName' },
    { label: 'Branch Name', className: 'w-25', key: 'branchName' },
    {
      label: 'GL Name',
      className: 'w-25',
      key: 'chartOfAccountName'
    },
    { label: 'GL Code', className: 'w-25', key: 'chartOfAccountNo' },
    {
      label: 'Retained EarningAmmount',
      className: 'w-25',
      key: 'retainedEarningAmount'
    },
    { label: 'Transaction No.', className: 'w-25', key: 'transactionNo' }
  ];
  return (
    <CommonModal show={show} size={'xl'}>
      <CommonFormLayout title={'Retained List'} closebtn={onClose}>
        {data?.data?.totalRecords > 0 ? (
          <CommonTable
            headings={headings}
            data={data?.data}
            isLoading={isLoading}
            page={page}
            size={size}
            setPage={setPage}
            setSize={setSize}
            action
            disablePagination={true}
          />
        ) : (
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center'
            }}>
            <div>
              <p
                style={{
                  textAlign: 'center',
                  fontSize: '30px',
                  fontStyle: 'bold'
                }}>
                No Data Found !
              </p>
              <img src={SearchLoader} alt="loader" width={200} height={200} />
            </div>
          </div>
        )}
      </CommonFormLayout>
    </CommonModal>
  );
};

export default RetainedList;

