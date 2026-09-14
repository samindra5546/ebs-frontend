import React, { Fragment, useState } from 'react';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';

import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIATARate from '../../hooks/useIATARate';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

import { formatDateWithTime12H } from '../../utilities/acc_dateFormatter';
import formatDate from '../../utils/formatDate';
import { useNavigate } from 'react-router-dom';
import AccPageTitle from '../../components/common/AccPageTitle';

const { CONFIG_TITLE_TXT, CURRENCY_RATE_TXT, CURRENCY_RATE_LIST_TXT } =
  BREADCRUMB_TEXT.config;

const CurrencyRate = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();
  const { omitIATAColumns } = useIATARate();

  const navigate = useNavigate();

  const { data: currencyDropdown } = useGET(API.DropdownForCurrency);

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
    // {
    //   label: 'Branch',
    //   name: 'branchId',
    //   type: 'searchableDropdown',
    //   options: branchDropdown?.data,
    //   placeholder: 'Select branch'
    // },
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
  const [searchValues, setSearchValues] = useState({});

  // The IATA column is dropped when the company quotes a single rate - it
  // would otherwise repeat the Bank column verbatim. `omitIATAColumns` is a
  // no-op when the company does have a separate IATA rate, so this is
  // applied unconditionally.
  const headings = omitIATAColumns([
    { label: 'Currency Code', key: 'currencyCode', className: 'text-center' },
    {
      label: 'Conversion Date',
      key: 'conversionDate',
      className: 'w-25',
      render: (value) => {
        if (value) {
          return formatDateWithTime12H(value);
        }
      }
    },
    {
      label: 'Bank Rate',
      key: 'usdToTargetRateBank',
      className: 'w-25 text-end'
    },
    {
      label: 'IATA Rate',
      key: 'usdToTargetRateIATA',
      className: 'w-25 text-end'
    }
  ]);

  const handleAddBtn = () => {
    navigate('set-up');
  };

  const isSearching = useIsSearching(searchValues);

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
      <AccPageTitle
        activeMenu={CURRENCY_RATE_TXT}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CURRENCY_RATE_LIST_TXT}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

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
