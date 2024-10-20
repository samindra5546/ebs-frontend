import React, { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import { TableLoaderSkeleton } from '../../../shared/components/table';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';

export const serviceStatus = [
  {
    label: 'Active',
    value: true
  },
  {
    label: 'Inactive',
    value: false
  }
];

const VisaServiceList = () => {
  const navigate = useNavigate();

  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});

  const {
    page: page,
    size: size,
    setPage,
    setSize,
    setPagination
  } = useUrlPagination();
  const defaultParam = {
    countryName: null,
    serviceName: null,
    modeIds: null,
    entryTypeIds: null,
    isActive: null
  };

  const {
    mutate,
    data: searchData,
    isLoading: searchDataLoading
  } = usePostMutation(
    `/countryWiseVisaService/search`,
    {
      isDisableToaster: true,
      onSuccess: (data) => {
        if (data?.data) {
          const { content, ...rest } = data.data;
          setPagination(rest);
        }
      }
    },
    {
      params: {
        pageNumber: page,
        pageSize: size
      }
    }
  );

  //get visa mode dropdown
  const { data: modes, isLoading: isModesLoading } = useGetQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  //get entry type dropdown
  const { data: entryTypes, isLoading: isentryTypesLoading } = useGetQuery(
    ['entryTypes'],
    '/countryWiseVisaService/entryType/dropDown',
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const onSubmit = (data) => {
    const newObject = {};
    newObject.countryName = data?.countryName ?? null;
    newObject.serviceName = data?.serviceName ?? null;
    newObject.modeIds =
      data?.modeIds?.length > 0
        ? data?.modeIds?.map((item) => item?.value)
        : null;
    newObject.entryTypeIds =
      data?.entryTypeIds?.length > 0
        ? data?.entryTypeIds?.map((item) => item?.value)
        : null;
    newObject.isActive =
      data?.isActive == 'true'
        ? true
        : data?.isActive == 'false'
          ? false
          : null;

    setIsSearchOn(true);
    setSearchParam(newObject);
    setPage(1);
    setSize(10);

    mutate(newObject);
  };

  //action function
  const countryWiseVisaListAction = (row) => {
    return searchDataLoading ? (
      <TableLoaderSkeleton roleDeleteLoading />
    ) : (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/visa-service-list/create', {
                state: {
                  // inquiryId: row?.original?.inquiryId,
                  inheritFromId: row?.original?.id
                }
              });
            }}
          />

          <DeleteAction
            title="Visa Service"
            apiEndpoint={`/countryWiseVisaService`}
            id={row?.original?.id}
            refetch={refetchVisaServiceList}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    {
      key: 'visaServiceName',
      header: () => <span>Visa Service Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            <TableCellLargeText cellValue={p.getValue()} />
          </div>
        </>
      )
    },
    {
      key: 'visaCountry',
      header: () => <span>Country Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    },
    { key: 'visaMode', header: () => <span>Visa Mode</span> },
    {
      key: 'visaType',
      header: () => <span>Visa Type</span>,
      cell: (props) => <>{props.getValue()}</>
    },
    {
      key: 'visaEntryType',
      header: () => <span>Entry Type</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    },
    {
      key: 'validity',
      header: () => <span className="p-4">Validity</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            <TableCellLargeText cellValue={p.getValue()} />
          </div>
        </>
      )
    },
    {
      key: 'maxStay',
      header: () => <span>Maximum Stay</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            <TableCellLargeText cellValue={p.getValue()} />
          </div>
        </>
      )
    },
    {
      key: 'processingTime',
      header: () => <span>Processing Time</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            <TableCellLargeText cellValue={p.getValue()} />
          </div>
        </>
      )
    },
    {
      key: 'visaFeePerPerson',
      header: () => <span>Visa Fee</span>,
      cell: (props) => <>{props.getValue()}</>
    },
    {
      key: 'serviceChargePerPerson',
      header: () => <span>Service Charge</span>,
      cell: (props) => <>{props.getValue()}</>
    },
    {
      key: 'salesChannel',
      header: () => <span>Sales Channel</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => countryWiseVisaListAction(row)
    }
  ];

  const { columnData: visaServiceColumn } = useTableColumn({ columnsData });

  const advanceSearchFields = [
    {
      name: 'countryName',
      label: 'Country Name',
      type: 'input'
    },
    {
      name: 'serviceName',
      label: 'Visa Service Name',
      type: 'input'
    },
    {
      name: 'modeIds',
      label: 'Visa Mode',
      options: modes,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'entryTypeIds',
      label: 'Entry Type',
      options: entryTypes,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      options: serviceStatus,
      type: 'select'
    }
  ];

  const refetchVisaServiceList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchVisaServiceList();
  }, [page, size]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Country Wise Visa Service List'}
        motherMenu="Visa Service"
        pageContent={'Visa Service List : Visa Service'}
      />

      <div className="d-flex justify-content-end gap-2 mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/visa-service-list/create')}>
          Create
        </button>
      </div>

      <CustomTable
        isLoading={searchDataLoading}
        columns={visaServiceColumn}
        data={searchData?.data?.content}
        fieldArray={advanceSearchFields}
        onSearch={onSubmit}
        title="Country Wise Visa Service List"
        serverPagination
      />
    </Fragment>
  );
};

export default VisaServiceList;
