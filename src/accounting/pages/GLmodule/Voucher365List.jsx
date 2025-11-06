import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';
import { Col, Row } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';

import '../../components/GLmodule/Helpers365/__common_styles_365.css';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import useAccessPermission from '../../hooks/useAccessPermission';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import formatDate from '../../utils/formatDate';

const Voucher365List = () => {
  const { SUBMIT, CLEAR } = FORM_TEXTS;
  const [searchLayout, setSearchLayout] = useState(false);
  const [param, setParam] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { data: { data: usersData = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const {
    data: dataFromAPI,
    isLoading,
    refetch
  } = useGET(
    `/api/Transaction/GetAllBatchCode`,
    { ...param, pageNumber: page, pageSize: size },
    !!Object.keys(param)?.length > 0
  );

  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  // const { hasPermission: hasBulkDeletePermission } = useAccessPermission(
  //   AccountingComponentCode.TransactionsBulkDelete
  // );

  // const { hasPermission: hasBulkPostingPermission } = useAccessPermission(
  //   AccountingComponentCode.TransactionsBulkPost
  // );

  // const { hasPermission: hasAllExportPermission } = useAccessPermission(
  //   AccountingComponentCode.ExportAllTransactions
  // );
  // const { hasPermission: hasPostedExportPermission } = useAccessPermission(
  //   AccountingComponentCode.ExportPostedTransactions
  // );

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          fromDate: yup.string().required('From Date is Required'),
          toDate: yup.string().required('To Date is Required')
        })
        .test(
          'dateValidation',
          '"From Date" is greater than "To Date"',
          (values) => !(new Date(values.fromDate) > new Date(values.toDate))
        )
    )
    // defaultValues: initialValues
  });

  const filterFields = [
    {
      type: 'text',
      name: 'batchCode',
      label: 'Batch Code',
      placeholder: 'Enter Batch Code'
    },
    {
      type: 'searchableDropdown',
      name: 'createdUserId',
      label: 'User',
      options: usersData?.length > 0 ? usersData : []
      // placeholder: 'Enter Document No.'
    },
    // {
    //   type: 'searchableMultiselectDropdown',
    //   name: 'voucherCategoryIds',
    //   label: 'Document Type',
    //   options: voucherTypeDropDown
    // },
    {
      type: 'text',
      name: 'batchReference',
      label: 'Reference',
      placeholder: 'Enter Reference'
    },
    {
      label: 'From Date',
      name: 'fromDate',
      type: 'datePicker',
      required: true
    },
    {
      label: 'To Date',
      name: 'toDate',
      type: 'datePicker',
      required: true
    }
  ];

  const onSubmit = (data) => {
    const formData = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    console.log(formData);
    setParam(formData);
  };

  const handleReset = () => reset();

  return (
    <>
      <AccPageTitle activeMenu={'Voucher Batch List'} motherMenu={'Voucher'} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher List'}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // handleExport={handleExport}
              // enableExport={isDownloadable && !searchLayout}
              // excelIsLoading={excelLoading}
              // handleAdd={handleAddBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={true}
              // disabledAdd={!hasAddPermission}
            />

            {searchLayout && hasViewPermission && (
              <form
                className="form-valid p-3"
                onSubmit={handleSubmit(onSubmit)}>
                <Row className="g-2">
                  {filterFields?.map((field) => (
                    <Col
                      key={field?.name}
                      xs={12}
                      sm={12}
                      lg={6}
                      xl={4}
                      xxl={4}>
                      <CommonInputFields
                        control={control}
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        placeholder={field?.placeholder}
                        required={field?.required}
                        errors={errors}
                        {...(field?.type === 'searchableDropdown' && {
                          labelKey: field?.dataLabel,
                          valueKey: field?.dataValue,
                          options: field?.options,
                          isClearable: true
                        })}
                        {...(field?.type ===
                          'searchableMultiselectDropdown' && {
                          options: field?.options
                        })}
                        {...(field?.type === 'datePicker' && {
                          canEdit: true
                        })}
                      />
                    </Col>
                  ))}
                </Row>

                {/* --- Error Message --- */}
                {errors?.['']?.message && (
                  <p className="text-danger m-0 pb-2 text-center">
                    {errors?.['']?.message}
                  </p>
                )}

                {/* --- Action Buttons --- */}
                <div className="col-xl-12 form-group">
                  <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center">
                    <button
                      type="reset"
                      className="btn btn-danger px-3"
                      onClick={handleReset}>
                      {CLEAR}
                    </button>

                    <button type="submit" className="btn btn-primary px-3">
                      {SUBMIT}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Voucher365List;

