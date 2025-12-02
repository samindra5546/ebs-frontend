import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { API } from '../../api/endpoints';
import useAccessPermission from '../../hooks/useAccessPermission';
import useGET from '../../hooks/use-get.hook';
import { Badge, Button, Form } from 'react-bootstrap';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import usePut from '../../hooks/use-put.hook';
import CommonTable from '../../components/common/CommonTable';

const AccountCodeSetup = () => {
  const [postData, setPostData] = useState([]);
  const { hasAddPermission } = useAccessPermission();

  const { ACC_CODE_SET_UP, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const { data, isLoading, refetch } = useGET(
    `${API.GET_CHART_OF_ACCOUNTS}?getAll=true`,
    null,
    hasAddPermission
  );
  const glList = data?.data || [];

  const onSuccess = (message) => {
    notifySuccess(message);
    setPostData([]);
    refetch();
  };

  const { mutate } = usePut(API.SET_ACC_CODE, onSuccess);

  const handleUpdate = () => {
    mutate(postData);
  };

  const headings = [
    {
      label: '',
      key: 'id',
      className: 'px-2 text-center',
      render: (value, item) => {
        const id = value;
        const originalCode = item?.accountCode ?? '';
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
      }
    },
    {
      label: 'Code',
      key: 'accountCode',
      style: { width: '150px' },
      render: (value, item) => {
        const id = item?.id;
        const originalCode = value ?? '';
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
    { label: 'Name', key: 'accName' },
    { label: 'Number', key: 'accountNo' },
    { label: 'Type', key: 'accTypeName' },
    {
      label: 'Is Recon GL',
      key: 'isReconGL',
      className: 'text-center',
      render: (value) =>
        value ? (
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
      label: 'Status',
      key: 'accStatus',
      className: 'text-center',
      render: (value) =>
        value ? <span>🟢 Active</span> : <span>🔴 Inactive</span>
    }
  ];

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
              <CommonTable
                headings={headings}
                data={glList}
                isLoading={isLoading}
                disablePagination={true}
                page={0}
                size={0}
                enableSearch
              />
            </div>

            <div
              style={{ ...floatingButtonStyle }}
              className="d-flex align-items-center justify-content-center gap-3">
              <Button variant="danger" onClick={() => setPostData([])}>
                Reset
              </Button>

              <Button variant="primary" onClick={handleUpdate}>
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

