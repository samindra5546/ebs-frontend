import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { API } from '../../api/endpoints';
import useAccessPermission from '../../hooks/useAccessPermission';
import { useMemo } from 'react';
import useGET from '../../hooks/use-get.hook';
import { Badge, Button, Form } from 'react-bootstrap';
import { notifySuccess } from '@accounting/utils/customToast';
import usePut from '../../hooks/use-put.hook';
import DataTable from '../../components/common/DataTable/DataTable';

const AccountCodeSetup = () => {
  const [postData, setPostData] = useState([]);
  const { hasAddPermission } = useAccessPermission();

  const { ACC_CODE_SET_UP, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const { data, isLoading, refetch } = useGET(
    `${API.GlCode}?getAll=true`,
    null,
    hasAddPermission
  );
  const glList = data?.data || [];

  const onSuccess = (message) => {
    notifySuccess(message);
    setPostData([]);
    refetch();
  };

  const { mutate, isLoading: updateInProgress } = usePut(
    API.SET_ACC_CODE,
    onSuccess
  );

  const handleUpdate = () => {
    mutate(postData);
  };

  const columns = useMemo(
    () => [
      {
        header: '',
        accessorKey: 'id',
        size: 50,
        cell: ({ getValue, row }) => {
          const id = getValue();
          const originalCode = row.original?.accountCode ?? '';
          const isSelected = postData.some((p) => p.chartOfAccountId === id);

          return (
            <Form.Check
              checked={isSelected}
              onChange={(e) => {
                const checked = e.target.checked;

                if (checked) {
                  setPostData((prev) => [
                    ...prev,
                    { chartOfAccountId: id, accountCode: originalCode }
                  ]);
                } else {
                  setPostData((prev) =>
                    prev.filter((p) => p.chartOfAccountId !== id)
                  );
                }
              }}
            />
          );
        },
        enableSorting: false,
        enableColumnFilter: false
      },
      {
        header: 'Code',
        accessorKey: 'accountCode',
        size: 150,
        cell: ({ getValue, row }) => {
          const id = row.original?.id;
          const originalCode = getValue() ?? '';
          const selectedItem = postData.find((p) => p.chartOfAccountId === id);

          const fieldValue = selectedItem
            ? selectedItem.accountCode
            : originalCode;

          return (
            <Form.Control
              autoComplete="off"
              maxLength={10}
              placeholder="Code"
              disabled={!selectedItem}
              value={fieldValue}
              onChange={(e) => {
                const newValue = e.target.value;

                setPostData((prev) =>
                  prev.map((p) =>
                    p.chartOfAccountId === id
                      ? { ...p, accountCode: newValue }
                      : p
                  )
                );
              }}
            />
          );
        }
      },
      { header: 'Name', accessorKey: 'accName' },
      { header: 'Number', accessorKey: 'accountNo' },
      { header: 'Type', accessorKey: 'accTypeName' },
      {
        header: 'Is Recon GL',
        accessorKey: 'isReconGL',
        meta: { align: 'center' },
        cell: ({ getValue }) =>
          getValue() ? (
            <Badge bg="success" pill>
              Yes
            </Badge>
          ) : (
            <Badge bg="danger" pill>
              No
            </Badge>
          )
      },
      {
        header: 'Status',
        accessorKey: 'accStatus',
        meta: { align: 'center' },
        cell: ({ getValue }) =>
          getValue() ? <span>🟢 Active</span> : <span>🔴 Inactive</span>
      }
    ],
    [postData]
  );

  return (
    <>
      <AccPageTitle
        activeMenu={ACC_CODE_SET_UP}
        motherMenu={INTEGRATION_TITLE_TXT}
      />
      <div className="row">
        <div className="col-12">
          <div className="card p-3">
            <div className="card-body">
              <DataTable
                columns={columns}
                data={glList}
                isLoading={isLoading}
                page={1}
                size={glList.length}
                setPage={() => {}}
                setSize={() => {}}
                totalPages={1}
                canPaginate={false}
                totalRecords={glList.length}
                enableGlobalFilter={true}
                showColVisibilitySetting={false}
                isHeaderSticky={true}
              />
            </div>

            <div
              style={{ ...floatingButtonStyle }}
              className="d-flex align-items-center justify-content-center gap-3">
              <Button variant="danger" onClick={() => setPostData([])}>
                Reset
              </Button>

              <Button
                variant="primary"
                onClick={handleUpdate}
                disabled={updateInProgress}>
                Update
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountCodeSetup;

const floatingButtonStyle = {
  position: 'fixed',
  bottom: '4rem',
  right: '2rem',
  zIndex: 9999,
  backgroundColor: '#fff',
  padding: '0.625rem 2rem',
  borderRadius: '0.625rem',
  boxShadow: '0 0 10px rgba(0,0,0,0.1)',
  border: '1px solid var(--primary)'
};
