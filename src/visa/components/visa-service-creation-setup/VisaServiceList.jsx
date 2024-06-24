import React, { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TableLoaderSkeleton } from '../../../tour/components/common/table';
import { CiFilter } from 'react-icons/ci';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { Controller, useForm } from 'react-hook-form';
import { Button, Modal } from 'react-bootstrap';
import {
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  CustomSelect,
  CustomAdvanceSelect
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import { useDebounce } from '../../../shared/hooks/useDebounce';

const VisaServiceList = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [countryNameSearch, setCountryNameSearch] = useState('');
  const [visaServiceSearch, setVisaServiceSearch] = useState('');

  const debouncedCountryNameSearch = useDebounce(countryNameSearch, 500);
  const debouncedVisaServiceSearch = useDebounce(visaServiceSearch, 500);
  const advanceSearchDefault = {
    status: true,
    country: null,
    service: null,
    mode: null,
    entryTypes: null
  };

  const {
    data: countryWiseVisaServiceList,
    isLoading: countryWiseVisaServiceListLoading,
    refetch: countryWiseVisaServiceListRefetch
  } = useGetQuery([`visa-service-list`], `countryWiseVisaService`, {
    onSuccess: (data) => {
      // rollbackPageByRecords(data?.content);
    }
  });

  const { handleSubmit, control, reset } = useForm({
    mode: 'all',
    defaultValues: advanceSearchDefault
  });

  const {
    mutate,
    data: searchData,
    isLoading: searchDataLoading
  } = usePostMutation(`/countryWiseVisaService/search`, {
    isDisableToaster: true,
    onSuccess: (res) => {
      isModalOpen && setIsModalOpen(false);
      if (!res) return;
    }
  });

  //get country name list dropdown
  const { data: countryNameList, isLoading: isCountryNameLoading } =
    useGetQuery(
      [`country-list , ${debouncedCountryNameSearch}`],
      '/countryWiseVisaService/visaCountry/dropDown',
      {
        enabled: isModalOpen
      },
      {
        countryName: debouncedCountryNameSearch
      }
    );

  //get visa service name dropdown
  const { data: services, isLoading: isServicesLoading } = useGetQuery(
    [`services, ${debouncedVisaServiceSearch}`],
    '/countryWiseVisaService/countryWiseVisaService/dropDown',
    {
      enabled: isModalOpen
    },
    {
      visaServiceName: debouncedVisaServiceSearch
    }
  );

  //get visa mode dropdown
  const { data: modes, isLoading: isModesLoading } = useGetQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {
      enabled: isModalOpen
    }
  );

  //get entry type dropdown
  const { data: entryTypes, isLoading: isentryTypesLoading } = useGetQuery(
    ['entryTypes'],
    '/countryWiseVisaService/entryType/dropDown',
    {
      enabled: isModalOpen
    }
  );

  //search data by using advance search
  const onSubmit = (data) => {
    // const formData = new FormData();
    const newObject = {
      serviceIds: [],
      countryIds: [],
      modeIds: [],
      entryTypeIds: [],
      isActive: true
    };

    if (data?.country)
      newObject.countryIds = data?.country?.map((item) => item?.id);
    if (data?.service)
      newObject.serviceIds = data?.service?.map((item) => item?.id);
    if (data?.mode) newObject.modeIds = data?.mode?.map((item) => item?.id);
    if (data?.entryTypes)
      newObject.entryTypeIds = data?.entryTypes?.map((item) => item?.id);
    if (typeof data?.status === 'boolean' && data?.status === true) {
      newObject.isActive = true;
    } else if (typeof data?.status === 'boolean' && data?.status === false) {
      newObject.isActive = false;
    }
    mutate(newObject);
  };

  //action function
  const countryWiseVisaListAction = (row) => {
    return countryWiseVisaServiceListLoading ? (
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
            refetch={countryWiseVisaServiceListRefetch}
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

  useEffect(() => {
    countryWiseVisaServiceListRefetch();
  }, []);

  const handleReset = () => {
    reset(advanceSearchDefault);
    mutate({
      serviceIds: [],
      countryIds: [],
      modeIds: [],
      entryTypeIds: []
      // isActive: true
    });
  };

  const handleCountrySearch = (newValue, action) => {
    if (action?.action == 'input-change') {
      setCountryNameSearch(newValue);
    }
  };
  const handleVisaServiceSearch = (newValue, action) => {
    if (action?.action == 'input-change') {
      setVisaServiceSearch(newValue);
    }
  };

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
        <button
          className="border border-secondary rounded px-3 py-1"
          onClick={() => setIsModalOpen(true)}>
          <CiFilter className="fs-3" />
        </button>
      </div>

      <Modal
        show={isModalOpen}
        size="lg"
        onEscapeKeyDown={() => setIsModalOpen(false)}>
        <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
          <Modal.Header>
            <Modal.Title>Advance Search</Modal.Title>
            <IoIosCloseCircleOutline
              onClick={handleReset}
              style={{
                width: '32px',
                height: '32px',
                color: 'red',
                cursor: 'pointer'
              }}
            />
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="row g-4 position-relative">
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="country"
                    label="Country"
                    options={countryNameList}
                    isMultiSelect
                    inlineLabel={false}
                    onSearch={handleCountrySearch}
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.name,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="service"
                    label="Visa Service Name"
                    options={services}
                    inlineLabel={false}
                    onSearch={handleVisaServiceSearch}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="mode"
                    label="Visa Mode"
                    options={modes}
                    inlineLabel={false}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="entryTypes"
                    label="Entry Type"
                    options={entryTypes}
                    inlineLabel={false}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>

                <div className="col-lg-6">
                  <div>
                    <FormLabel title="Status" />
                    <Controller
                      name="status"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              value={true}
                              checked={value === true}
                              onChange={() => {
                                onChange(true);
                              }}
                              id="status1"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="status1">
                              Active
                            </label>
                          </div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              value={false}
                              checked={value === false}
                              onChange={() => {
                                onChange(false);
                              }}
                              id="status2"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="status2">
                              Inactive
                            </label>
                          </div>
                        </div>
                      )}
                    />
                  </div>
                </div>
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <div className="w-100 d-flex justify-content-end align-items-center gap-2">
              <Button
                variant="secondary"
                className="px-5"
                type="submit"
                disabled={searchDataLoading}>
                Search
              </Button>
              <Button
                variant="outline-secondary"
                className="px-5"
                type="reset"
                onClick={() => reset(advanceSearchDefault)}
                disabled={searchDataLoading}>
                Reset
              </Button>
            </div>
          </Modal.Footer>
        </form>
      </Modal>

      <CustomTable
        isLoading={searchDataLoading ?? countryWiseVisaServiceListLoading}
        columns={visaServiceColumn}
        data={searchData?.data ? searchData?.data : countryWiseVisaServiceList}
        title="Country Wise Visa Service List"
      />
    </Fragment>
  );
};

export default VisaServiceList;

