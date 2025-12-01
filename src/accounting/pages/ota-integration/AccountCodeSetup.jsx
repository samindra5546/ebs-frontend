import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { API } from '../../api/endpoints';
import useAccessPermission from '../../hooks/useAccessPermission';
import useGET from '../../hooks/use-get.hook';
import DataTable from '../../components/common/DataTable/DataTable';
import { Badge, Button, Form } from 'react-bootstrap';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import usePut from '../../hooks/use-put.hook';

const AccountCodeSetup = () => {
  const [postData, setPostData] = useState([]);
  //   const [isAllChecked, setIsAllChecked] = useState(false);

  const { hasAddPermission } = useAccessPermission();

  const { ACC_CODE_SET_UP, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const { data, isLoading, refetch } = useGET(
    `${API.GET_CHART_OF_ACCOUNTS}?getAll=true`,
    null,
    hasAddPermission
  );
  const glList = data?.data || [];

  //   const handleCheckboxChange = (e) => {
  //     const isChecked = e.target.checked;
  //     setIsAllChecked(isChecked);

  //     if (isChecked) {
  //       setPostData(
  //         glList?.map((item) => ({
  //           chartOfAccountId: item?.id,
  //           accountCode: item?.accountCode ?? ''
  //         }))
  //       );
  //     } else {
  //       setPostData([]);
  //     }
  //   };

  //   const uncheckCheckbox = () => {
  //     setIsAllChecked(false);
  //     setPostData([]);
  //   };

  const onSuccess = (message) => {
    notifySuccess(message);
    setPostData([]);
    refetch();
  };

  const { mutate } = usePut(API.SET_ACC_CODE, onSuccess);

  const handleUpdate = () => {
    console.log(postData);

    mutate(postData);
  };

  const columns = [
    {
      header: 'SL',
      accessorKey: 'sl',
      size: 50,
      cell: ({ row }) => row.index + 1,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    },
    {
      header: () => null,
      // <label className="d-flex align-items-center justify-content-center gap-2">
      //   <input
      //     type="checkbox"
      //     className="form-check-input"
      //     checked={isAllChecked}
      //     onChange={handleCheckboxChange}
      //   />
      //   All
      // </label>
      accessorKey: 'id',
      cell: ({ row }) => {
        const id = row.original.id;
        const originalCode = row.original.accountCode ?? '';

        const isSelected = postData.some((p) => p.chartOfAccountId === id);

        return (
          <Form.Check
            checked={isSelected}
            onChange={(e) => {
              const checked = e.target.checked;

              if (checked) {
                // Add to postData
                setPostData((prev) => [
                  ...prev,
                  { chartOfAccountId: id, accountCode: originalCode }
                ]);
              } else {
                // Remove from postData
                setPostData((prev) =>
                  prev.filter((p) => p.chartOfAccountId !== id)
                );
              }
            }}
          />
        );
      },
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      size: 80,
      meta: {
        align: 'center',
        hideInToggler: true
      }
    },
    {
      header: 'Code',
      accessorKey: 'accountCode',
      cell: ({ row }) => {
        const id = row.original.id;
        const originalCode = row.original.accountCode ?? '';
        const selectedItem = postData.find((p) => p.chartOfAccountId === id);

        const value = selectedItem
          ? selectedItem.accountCode // selected → use postData value
          : originalCode; // not selected → show original

        return (
          <Form.Control
            autoComplete="off"
            maxLength={10}
            placeholder="Code"
            disabled={!selectedItem}
            value={value}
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
      },
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      size: 100,
      meta: {
        align: 'center',
        hideInToggler: true
      }
    },
    {
      header: 'Name',
      accessorKey: 'accName',
      filterFn: 'customFilter',
      size: 300
    },
    {
      header: 'Number',
      accessorKey: 'accountNo',
      filterFn: 'customFilter',
      size: 160,
      meta: {
        align: 'center'
      }
    },
    {
      header: 'GL Type',
      accessorKey: 'accTypeName',
      filterFn: 'customFilter',
      meta: {
        align: 'center'
      }
    },
    {
      header: 'Is Recon GL',
      accessorKey: 'isReconGL',
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? (
          <Badge bg="success" pill>
            Yes
          </Badge>
        ) : (
          <Badge bg="danger" pill>
            No
          </Badge>
        );
      },
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Yes' },
          { value: false, label: 'No' }
        ]
      },
      filterFn: 'selectorFilter',
      enableGlobalFilter: false
    },
    {
      header: 'Recon GL For',
      accessorKey: 'reconGLFor',
      filterFn: 'customFilter',
      meta: {
        align: 'center'
      }
    },
    {
      header: 'Status',
      accessorKey: 'accStatus',
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? <span>🟢 Active</span> : <span>🔴 Inactive</span>;
      },
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Active' },
          { value: false, label: 'Inactive' }
        ]
      },
      filterFn: 'selectorFilter',
      enableGlobalFilter: false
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
            <DataTable
              columns={columns}
              data={glList}
              isLoading={isLoading}
              isHeaderSticky
            />

            <div
              className="my-3 text-end pe-2"
              // style={{ border: '1px solid red' }}
            >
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

