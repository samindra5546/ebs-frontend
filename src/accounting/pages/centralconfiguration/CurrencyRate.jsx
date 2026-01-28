import React, { Fragment, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';

import { API } from '../../api/endpoints';
import { CreateorUpdateCurrencyRate } from '../../components/centralconfiguration';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
// import CurrencyList from '../../utils/CurrencyList.json';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useAccessPermission from '../../hooks/useAccessPermission';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

import { formatDateWithTime12H } from '../../utilities/acc_dateFormatter';
import formatDate from '../../utils/formatDate';

const {
  CONFIG_TITLE_TXT,
  CURRENCY_RATE_TXT,
  CURRENCY_RATE_LIST_TXT,
  CURRENCY_RATE_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const CurrencyRate = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { data: currencyDropdown } = useGET(API.DropdownForCurrency);
  const { data: branchDropdown } = useGET(
    `${API.BranchByCompany}?includeHeadOffice=true&IsActive=true`
  );

  const searchFields = [
    {
      label: 'Currency code',
      name: 'currencyId',
      type: 'searchableDropdown',
      options: currencyDropdown?.data,
      dataLabel: 'code',
      dataValue: 'id',
      placeholder: 'Select Currency'
    },
    {
      label: 'Branch',
      name: 'branchId',
      type: 'searchableDropdown',
      options: branchDropdown?.data,
      placeholder: 'Select branch'
    },
    {
      label: 'Rate For Date',
      name: 'conversionDate',
      type: 'date',
      placeholder: 'Select Rate Date'
    }
  ];

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);

  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();
  const [searchValues, setSearchValues] = useState({});

  const headings = [
    { label: 'Branch Name', key: 'branchName' },
    { label: 'Currency Code', key: 'currencyCode' },
    {
      label: 'Conversion Date',
      key: 'conversionDate',
      render: (value) => {
        if (value) {
          return formatDateWithTime12H(value);
        }
      }
    },
    { label: 'To USD', key: 'toUSD' },
    { label: 'To BDT', key: 'toBDT' }
  ];

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditItem('');
    setTitle('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all Currency RATE
  const { data, isLoading, refetch } = useGET(
    API.GetallCurrencyRate +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
      conversionDate: formatDate(searchValues?.conversionDate)
    },
    hasViewPermission
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu={CURRENCY_RATE_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CURRENCY_RATE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? CURRENCY_RATE_CREATE_TXT : CURRENCY_RATE_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {addBtn && hasAddPermission && (
              <CreateorUpdateCurrencyRate
                closebtn={handleCloseForm}
                edititem={editItem}
                title={title}
                refetch={refetch}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CurrencyRate;

