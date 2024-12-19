import React, { useState, useEffect, useCallback } from 'react';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';

// import { transactionFilterData } from '../staticData';

import {
  getCurrentDate,
  getLastWeekDate
} from '../../../../utilities/dateFormatter';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';

import formatDate from '../../../utils/formatDate';
import useGET from '../../../hooks/use-get.hook';
import { Col, Row } from 'react-bootstrap';
import CommonInputFields from '../../common/CommonInputFields';
import { API } from '../../../api/endpoints';
import { useLocation } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';

const TransactionReportFilter = ({ setQuery, isEnabled = () => {} }) => {
  const { setPage } = useAccUrlPagination();
  const location = useLocation();
  const { pathname } = location || {};

  const postingKeyCategoryTypesMap = new Map([
    ['/supplier-invoice-list', 1],
    ['/customer-invoice-list', 2],
    ['/bank-payment-list', 3],
    ['/jv-invoice-list', 4]
  ]);

  //.........getting users data.........//
  const { data: { data: usersData = [] } = {} } = useGET(
    '/api/User/DropdownForUsers'
  );

  const userDropDown = usersData?.map((item) => ({
    name: item?.name,
    id: item?.id
  }));

  //.........getting voucher categories.........//
  const typeId = postingKeyCategoryTypesMap.get(pathname);
  const url = typeId
    ? `${API.DOCUMENT_TYPES_DD}?typeId=${typeId}`
    : `${API.DOCUMENT_TYPES_DD}`;
  const { data: { data: voucherTypesData = [] } = {} } = useGET(url);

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
  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          voucherCategoryIds: yup.string().required('Select One')
        })
        .required()
    ),
    defaultValues: {
      fromDate: getLastWeekDate(),
      toDate: getCurrentDate()
      // fromDate: typeId ? null : getLastWeekDate(),
      // toDate: typeId ? null : getCurrentDate()
    }
  });

  //   onSubmit
  const onSubmit = (data) => {
    const searchData = {
      ...data,
      fromDate: formatDate(data.fromDate),
      toDate: formatDate(data.toDate)
    };

    const { postingStatus, ...rest } = searchData;

    isEnabled(true);
    const searchQuery = Object.entries(rest)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setQuery(searchQuery);
    typeId ? null : setPage('1');
  };

  const handleReset = () => {
    isEnabled(true);
    reset();
    setQuery(
      // typeId ? '' :
      `fromDate=${getLastWeekDate()}&toDate=${getCurrentDate()}`

      // `PostingStatus=both&fromDate=${getCurrentDate()}&toDate=${getCurrentDate()}&PostingType=both&DateFilter=vd`
    );
    typeId ? null : setPage('1');
  };

  useEffect(() => {
    if (new Date(watch('fromDate')) > new Date(watch('toDate'))) {
      setValue('toDate', watch('fromDate'));
    }
  }, [watch('fromDate')]);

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
      name: 'transactionNo',
      label: 'Document No.',
      placeholder: 'Enter Document No.'
      // dataLabel: 'name',
      // dataValue: 'id',
      // options: []
    },
    {
      type: 'searchableDropdown',
      name: 'voucherCategoryIds', //VoucherCategoryIds
      label: 'Document Type',
      dataLabel: 'name',
      dataValue: 'id',
      options: voucherTypeDropDown
    },
    ...(typeId
      ? []
      : [
          {
            type: 'searchableDropdown',
            name: 'postingStatus',
            label: 'Posting Status',
            dataLabel: 'name',
            dataValue: 'id',
            options: isPostedOptions
          }
        ]),
    {
      type: 'searchableDropdown',
      name: 'userId',
      label: 'User',
      dataLabel: 'name',
      dataValue: 'id',
      options: userDropDown
    },
    {
      label: 'From Date',
      name: 'fromDate',
      type: 'datePicker'
    },
    {
      label: 'To Date',
      name: 'toDate',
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

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate);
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
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={4} xxl={4}>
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
                errors={errors}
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
                  min: field?.name === 'toDate' ? new Date(fromDate) : ''
                })}
              />
            </Col>
          ))}
        </Row>

        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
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

