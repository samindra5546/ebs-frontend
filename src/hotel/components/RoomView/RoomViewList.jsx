import React, { Fragment, useEffect, useState } from 'react';
import {
  useVisaPost,
  useVisaQuery
} from '../../../visa/visa-api/visaQueryClient';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import {
  DeleteAction,
  EditAction
} from '../../../shared/components/CustomTableActions';
import { TableLoaderSkeleton } from '../../../tour/components/common/table';
import { CustomVisaTableClient } from '../../../visa/components/common/CustomVisaTableClient';
import { CiFilter } from 'react-icons/ci';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import FormLabel from '../../../tour/components/common/FormLabel';
import { Controller, useForm } from 'react-hook-form';
import { Button, Modal } from 'react-bootstrap';
import { CustomSelect } from '../../../tour/components/hook-form-components';

const RoomViewList = () => {
  const columnHelper = createColumnHelper();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const advanceSearchDefault = {
    status: true
  };

  const {
    data: countryWiseVisaServiceList,
    isLoading: countryWiseVisaServiceListLoading,
    refetch: countryWiseVisaServiceListRefetch
  } = useVisaQuery([`visa-service-list`], `countryWiseVisaService`, {
    onSuccess: (data) => {
      // rollbackPageByRecords(data?.content);
    }
  });

  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    defaultValues: advanceSearchDefault
  });

  const {
    mutate,
    data: searchData,
    isLoading
  } = useVisaPost(`/countryWiseVisaService/search`, {
    isDisableToaster: true,
    onSuccess: (res) => {
      isModalOpen && setIsModalOpen(false);
      if (!res) return;
    }
  });

  //get country name list dropdown
  const { data: countryNameList, isLoading: isCountryNameLoading } =
    useVisaQuery(
      ['country-list'],
      '/countryWiseVisaService/visaCountry/dropDown',
      {
        enabled: isModalOpen
      }
    );

  //get visa service name dropdown
  const { data: services, isLoading: isServicesLoading } = useVisaQuery(
    ['services'],
    '/countryWiseVisaService/countryWiseVisaService/dropDown',
    {
      enabled: isModalOpen
    }
  );

  //get visa mode dropdown
  const { data: modes, isLoading: isModesLoading } = useVisaQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {
      enabled: isModalOpen
    }
  );

  //get entry type dropdown
  const { data: entryTypes, isLoading: isentryTypesLoading } = useVisaQuery(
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
              navigate('/country-visa-service', {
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

  const VisaServiceColumns = [
    columnHelper.accessor('visaServiceName', {
      header: () => <span>Room View Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('visaCountry', {
      header: () => <span>Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    // columnHelper.accessor('visaMode', {
    //   header: () => <span>Visa Mode</span>
    // }),
    // columnHelper.accessor('visaType', {
    //   header: () => <span>Visa Type</span>,
    //   cell: (props) => <>{props.getValue()}</>
    // }),
    // columnHelper.accessor('visaEntryType', {
    //   header: () => <span>Entry Type</span>,
    //   cell: (props) => <>{props.getValue()}</>
    // }),
    // columnHelper.accessor('validity', {
    //   header: () => <span>Validity</span>,
    //   cell: (props) => <>{props.getValue()}</>
    // }),
    // columnHelper.accessor('maxStay', {
    //   header: () => <span>Maximum Stay</span>,
    //   cell: (props) => <>{props.getValue()}</>
    // }),
    // columnHelper.accessor('processingTime', {
    //   header: () => <span>Processing Time</span>,
    //   cell: (p) => (
    //     <>
    //       <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
    //         {p.getValue()}
    //       </div>
    //     </>
    //   )
    // }),
    // columnHelper.accessor('visaFeePerPerson', {
    //   header: () => <span>Visa Fee</span>,
    //   cell: (props) => <>{props.getValue()}</>
    // }),
    // columnHelper.accessor('serviceChargePerPerson', {
    //   header: () => <span>Service Charge</span>,
    //   cell: (props) => <>{props.getValue()}</>
    // }),
    // columnHelper.accessor('salesChannel', {
    //   header: () => <span>Sales Channel</span>,
    //   cell: (p) => (
    //     <>
    //       <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
    //         {p.getValue()}
    //       </div>
    //     </>
    //   )
    // }),
    columnHelper.accessor('isActive', {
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
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => countryWiseVisaListAction(row)
    })
  ];

  useEffect(() => {
    countryWiseVisaServiceListRefetch();
  }, []);

  const handleReset = () => {
    reset();
    mutate({
      serviceIds: [],
      countryIds: [],
      modeIds: [],
      entryTypeIds: []
      // isActive: true
    });
  };

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Room View List'}
        motherMenu="Visa Service"
        pageContent={'Visa Service List : Visa Service'}
      />

      <div className="d-flex justify-content-end gap-2 mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/country-visa-service')}>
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
                  <CustomSelect
                    control={control}
                    name="country"
                    label="Country"
                    options={countryNameList}
                    inlineLabel={false}
                    // handleSearch={handleSearchInquiry}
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
                    name="service"
                    label="Visa Service Name"
                    options={services}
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
                disabled={isLoading}>
                Search
              </Button>
              <Button
                variant="outline-secondary"
                className="px-5"
                onClick={handleReset}
                disabled={isLoading}>
                Reset
              </Button>
            </div>
          </Modal.Footer>
        </form>
      </Modal>

      <CustomVisaTableClient
        columns={VisaServiceColumns}
        data={searchData?.data ? searchData?.data : countryWiseVisaServiceList}
        title="Room View List"
      />
    </Fragment>
  );
};

export default RoomViewList;
