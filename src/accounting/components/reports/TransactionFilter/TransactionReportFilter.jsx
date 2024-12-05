import React, { useState, useEffect, useCallback } from 'react';

import { useForm } from 'react-hook-form';

import { transactionFilterData } from '../staticData';

import { getCurrentDate } from '../../../../utilities/dateFormatter';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';

import formatDate from '../../../utils/formatDate';
import useGET from '../../../hooks/use-get.hook';
import { Col, Row } from 'react-bootstrap';
import CommonInputFields from '../../common/CommonInputFields';

const TransactionReportFilter = ({ setQuery, isEnabled }) => {
  const { setPage } = useAccUrlPagination();

  //.........getting users data.........//
  const { data: { data: usersData = [] } = {} } = useGET(
    '/api/User/DropdownForUsers'
  );

  const userDropDown = usersData?.map((item) => ({
    name: item?.name,
    id: item?.id
  }));

  //.........getting voucher categories.........//
  const { data: { data: voucherTypesData = [] } = {} } = useGET(
    '/api/Transaction/DropdownForVoucherCategories'
  );

  const voucherTypeDropDown = voucherTypesData?.map((item) => ({
    name: `${item?.name}`,
    id: item?.id
  }));

  //.........getting Subsidiary GL Code data.........//
  // const { data: { data: subsidiaryGLCodeData = [] } = {} } = useQuery(
  //   [
  //     `api/ChartofAccount/GetByGLCode?glCode=${subsidiaryGlCodeId}`,
  //     subsidiaryGlCodeId
  //   ],
  //   {
  //     cacheTime: 0,
  //     enabled: !!subsidiaryGlCodeId,
  //     onSuccess: ({ data }) => {
  //       const res = data.map((item) => {
  //         return {
  //           id: item.id,
  //           name: item.accountNo,
  //           accName: item.accName
  //         };
  //       });
  //       setSubsidiaryGlCodeIdList(res);
  //     }
  //   }
  // );

  // schema

  // const schema = yup
  //   .object({
  //     TransactionNo: yup.string().trim()
  //   })
  //   .required();

  // submit form
  const { handleSubmit, setValue, reset, control, watch } = useForm({
    defaultValues: {
      FromDate: getCurrentDate(),
      ToDate: getCurrentDate()
    }
  });

  //   onSubmit
  const onSubmit = (data) => {
    const searchData = {
      ...data,
      FromDate: formatDate(data.FromDate),
      ToDate: formatDate(data.ToDate)
    };

    const { postingStatus, ...rest } = searchData;

    isEnabled(true);
    const searchQuery = Object.entries(rest)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setQuery(searchQuery);
    setPage('1');
  };

  const handleReset = () => {
    isEnabled(true);
    reset();

    setQuery(
      `FromDate=${getCurrentDate()}&ToDate=${getCurrentDate()}`
      // `PostingStatus=both&FromDate=${getCurrentDate()}&ToDate=${getCurrentDate()}&PostingType=both&DateFilter=vd`
    );
    setPage('1');
  };

  useEffect(() => {
    if (new Date(watch('FromDate')) > new Date(watch('ToDate'))) {
      setValue('ToDate', watch('FromDate'));
    }
  }, [watch('FromDate')]);

  const isPostedOptions = [
    {
      id: 'true',
      name: 'Posted Voucher',
      value: true
    },
    {
      id: 'false',
      name: 'Unposted Voucher',
      value: false
    }
  ];

  const fields = [
    {
      type: 'text',
      name: 'TransactionNo',
      label: 'Transaction No.',
      placeholder: 'Enter Transaction No.'
      // dataLabel: 'name',
      // dataValue: 'id',
      // options: []
    },
    {
      type: 'searchableDropdown',
      name: 'voucherType', //VoucherCategoryIds
      label: 'Document Type',
      dataLabel: 'name',
      dataValue: 'id',
      options: voucherTypeDropDown
    },
    {
      type: 'searchableDropdown',
      name: 'postingStatus',
      label: 'Posting Status',
      dataLabel: 'name',
      dataValue: 'id',
      options: isPostedOptions
    },
    {
      type: 'searchableDropdown',
      name: 'UserId',
      label: 'User',
      dataLabel: 'name',
      dataValue: 'id',
      options: userDropDown
    },
    {
      label: 'From Date',
      name: 'FromDate',
      type: 'datePicker'
    },
    {
      label: 'To Date',
      name: 'ToDate',
      type: 'datePicker'
    }
  ];

  const handleIsPostedChange = (selectedId) => {
    const selectedOption = isPostedOptions.find(
      (option) => option.id === selectedId
    );
    setValue('IsPosted', selectedOption ? selectedOption.value : '');
  };

  const handleSearchableDropdown = (data, field) => {
    if (field?.name === 'postingStatus') handleIsPostedChange(data?.id);
  };

  const fromDate = watch('FromDate');
  const toDate = watch('ToDate');

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('ToDate', fromDate);
      // clearErrors('toDate');
    }
  }, [fromDate, toDate, setValue]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  return (
    <div className="form-validation">
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Row>
          {fields?.map((field) => (
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={4} xxl={3}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                // disabled={field?.disabled}
                // required={field?.required}
                // floatingLabel={field?.floatingLabel}
                // noBottomMargin={field?.noBottomMargin}
                // errors={errors}
                {...(field?.type === 'searchableDropdown' && {
                  labelKey: field?.dataLabel,
                  valueKey: field?.dataValue,
                  options: field?.options,
                  isClearable: true,
                  onChangeHandler: (data) =>
                    handleSearchableDropdown(data, field)
                })}
                {...(field?.type === 'datePicker' && {
                  canEdit: true,
                  min: field?.name === 'ToDate' ? new Date(fromDate) : ''
                })}
              />
            </Col>
          ))}
        </Row>

        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center  flex-wrap gap-2 ">
            <button
              type="button"
              className="btn btn-danger px-3"
              onClick={handleReset}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary px-3">
              Filter
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TransactionReportFilter;

