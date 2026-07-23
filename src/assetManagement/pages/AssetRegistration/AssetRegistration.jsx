import pdfMake from 'pdfmake/build/pdfmake.js';
import { useEffect, useState } from 'react';
import { BsEye, BsFiletypePdf } from 'react-icons/bs';
import { FaList } from 'react-icons/fa';
import { MdAdd, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonTooltip from '../../../accounting/components/common/CommonTooltip';
import LoadingButton from '../../../accounting/components/common/LoadingButton';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import { createDocDef } from '../../../accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '../../../accounting/utilities/vfs_fonts';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

//CRUD HOOKS
import { API } from '../../api/endPoint';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import ASSET_TYPE_OPTIONS from '../../Utils/asset_type';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import { getSearchFields, headings } from './AssetRegistration.config';

const AssetRegistration = () => {
  const { hasViewPermission, hasAddPermission, hasDownloadPermission } =
    useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetRegistration;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  // PurchaseDateFrom/PurchaseDateTo hand back native Date objects (from
  // CustomDatePicker) at local midnight. Axios's default param serializer
  // calls `.toISOString()` on those, which shifts the date backward for any
  // timezone ahead of UTC (e.g. BDT is UTC+6) - anchor to the picked
  // calendar date instead.
  const toIsoOrNull = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (date.toString() === 'Invalid Date') return null;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T00:00:00.000Z`;
  };

  const handleSearchFieldsValue = (payload) => {
    setSearchValues({
      ...payload,
      ...(payload?.PurchaseDateFrom
        ? { PurchaseDateFrom: toIsoOrNull(payload.PurchaseDateFrom) }
        : {}),
      ...(payload?.PurchaseDateTo
        ? { PurchaseDateTo: toIsoOrNull(payload.PurchaseDateTo) }
        : {})
    });
  };

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );

  const assetGroupOptions = assetGroupRes?.data ?? [];

  const handleRegisterAsset = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleDetails = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  const handleUpdateAsset = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const handleUpdateIndividualAsset = (row) => {
    navigate('other-cost', { state: { data: row, mode: 'update' } });
  };

  // Barcode - icon only for now, no route wired yet.
  const handleShowBarcode = () => {};

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-success',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleUpdateAsset,
      bgColor: 'btn-warning',
      tooltip: 'Batch',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <FaList color="white" size={14} />,
      handler: handleUpdateIndividualAsset,
      bgColor: 'btn-info',
      tooltip: 'Individual',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.UpdateIndividualAssetCost
    }
    // {
    //   icon: <BsUpcScan color="white" size={14} />,
    //   handler: handleShowBarcode,
    //   bgColor: 'btn-secondary',
    //   tooltip: 'Barcode',
    //   tooltipPlacement: 'bottom',
    //   componentCode: AccountingComponentCode.View
    // }
  ];

  const searchFields = getSearchFields(assetGroupOptions);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_REGISTRATION_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const assetTypeLabel = (value) =>
    ASSET_TYPE_OPTIONS.find((option) => option.value === value)?.label ??
    value ??
    '';

  const printPdf = () => {
    const header = [
      'Asset Code',
      'Asset Name',
      'Asset Group',
      'Asset Type'
    ].map((text) => ({ text, bold: true, fillColor: '#eeeeee' }));

    // ASSET_REGISTRATION_LIST's rows are nested one level deeper than
    // CommonTable's own `data` prop (data?.data?.data) - see CommonTable.jsx's
    // own `data?.data || data` fallback, which is reading this same object.
    const assetRows = data?.data?.data ?? [];

    const rows = assetRows.map((item) => [
      item?.assetCode ?? '',
      item?.assetName ?? '',
      item?.assetGroupName ?? '',
      assetTypeLabel(item?.assetType)
    ]);

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: {
              headerRows: 1,
              widths: ['*', '*', '*', '*'],
              body: [header, ...rows]
            },
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${LIST}.pdf`);
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd
            />

            {!searchLayout && (hasAddPermission || hasDownloadPermission) && (
              <div className="d-flex justify-content-end align-items-center gap-2 mt-3 me-3">
                {hasDownloadPermission && (
                  <CommonTooltip text={'PDF'}>
                    <button
                      type="button"
                      onClick={printPdf}
                      className="btn btn-success shadow sharp me-1"
                      disabled={isLoading}>
                      <BsFiletypePdf className="fs-3" />
                    </button>
                  </CommonTooltip>
                )}

                {hasAddPermission && (
                  <LoadingButton text="Register" onClick={handleRegisterAsset}>
                    <MdAdd size={20} />
                  </LoadingButton>
                )}
              </div>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <div className="dep-rules-table">
                  <CommonTable
                    headings={headings}
                    data={data?.data}
                    isLoading={isLoading}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetch}
                  />
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetRegistration;
