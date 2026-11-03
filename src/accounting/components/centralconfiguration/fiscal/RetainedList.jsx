// --- third-party packages ---
import React from 'react';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { SearchLoader } from '@accounting/assets';
import CommonFormLayout from '@accounting/components/common/CommonFormLayout';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useGET from '@accounting/hooks/use-get.hook';

// The list is always scoped to ONE fiscal year, so it is fetched in a single
// page and shown without a pager. Rows past this cap would not be shown.
const RETAINED_GL_PAGE_SIZE = 100;

const RetainedList = ({ tableData, show, setShow }) => {
  const onClose = () => {
    setShow(false);
  };

  const { data, isLoading } = useGET(
    API.GetAllRetainedGL +
      `?FinancialYearId=${tableData?.id}&PageNumber=1&PageSize=${RETAINED_GL_PAGE_SIZE}`,
    null,
    tableData?.id ? true : false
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
      label: 'Retained Earning Amount',
      className: 'w-25',
      key: 'retainedEarningAmount'
    },
    { label: 'Transaction No.', className: 'w-25', key: 'transactionNo' }
  ];

  return (
    <CommonModal show={show} size={'xl'}>
      <CommonFormLayout title={'Retained List'} closeBtn={onClose}>
        {isLoading ? (
          <CommonTable
            headings={headings}
            data={{}}
            isLoading={true}
            page={0}
            size={0}
            action
          />
        ) : data?.data?.totalRecords > 0 ? (
          <CommonTable
            headings={headings}
            data={data?.data}
            isLoading={false}
            page={0}
            size={0}
            action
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
              <img
                src={SearchLoader}
                alt="loader"
                width={200}
                height={200}
                style={{ borderRadius: '0.625rem' }}
              />
            </div>
          </div>
        )}
      </CommonFormLayout>
    </CommonModal>
  );
};

export default RetainedList;
