// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf, BsGrid3X3GapFill, BsListUl } from 'react-icons/bs';
import { MdEdit, MdDelete, MdRemoveRedEye } from 'react-icons/md';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { exportToExcel } from '@accounting/utils/exportToExcel';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import ProductFormModal from './ProductFormModal';
import {
  getProductExportColumns,
  getProductListHeadings,
  getProductSearchFields
} from './productSetup.constants';
import ProductTiles from './ProductTiles';

const VIEW_MODE = { LIST: 'list', TILES: 'tiles' };

const ProductManagementInfo = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.productManagement;

  const [searchLayout, setSearchLayout] = useState(false);
  const [viewMode, setViewMode] = useState(VIEW_MODE.LIST);

  const isListView = viewMode === VIEW_MODE.LIST;

  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);

  // formMode: null (closed) | 'create' | 'update' | 'view'
  const [formMode, setFormMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const isSearching = useIsSearching(searchValues);

  const { data: { data: categoryOptions = [] } = {} } = useGET(
    API.PRODUCT_CATEGORY_DROPDOWN,
    null,
    hasViewPermission
  );

  const { data: { data: warehouseOptions = [] } = {} } = useGET(
    API.DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );

  // categoryId on a product row is a bare GUID — the list response has no
  // categoryName of its own, so map it to a display name using the same
  // dropdown already fetched for the Category filter.
  const categoryOptionsById = useMemo(
    () =>
      categoryOptions.reduce((acc, opt) => {
        acc[opt?.id] = opt?.categoryName;
        return acc;
      }, {}),
    [categoryOptions]
  );

  const { data, isLoading, refetch } = useGET(
    API.LIST_PRODUCT + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const closeForm = () => {
    setFormMode(null);
    setSelectedRow(null);
  };

  const handleSaved = () => {
    refetch();
    closeForm();
  };

  const handleAddBtn = () => {
    setSelectedRow(null);
    setFormMode('create');
  };

  const handleEdit = (row) => {
    setSelectedRow(row);
    setFormMode('update');
  };

  const handleView = (row) => {
    setSelectedRow(row);
    setFormMode('view');
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Product deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(error?.response?.data?.message || 'Failed to delete product');
  };

  const { mutate: deleteProduct } = useDelete(
    API.DEL_PRODUCT,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (item) => {
    const confirmed = await checkForConfirmation({
      title: 'Are you sure?',
      msg: `Deleting "${item?.productName}", you won't be able to revert this!`,
      isWarning: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirmed) deleteProduct(item?.id);
  };

  const actionIcons = [
    {
      icon: <MdRemoveRedEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    },
    {
      icon: <MdEdit color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission
    }
  ];

  const searchFields = getProductSearchFields({
    categoryOptions,
    warehouseOptions
  });
  const headings = getProductListHeadings(categoryOptionsById);
  const exportColumns = getProductExportColumns(categoryOptionsById);

  // useGET's `data` is the pagination envelope { data: [...rows], totalPages,
  // totalRecords } — CommonTable unwraps this itself internally (data?.data
  // || data), which is why the table renders fine passing `data?.data`
  // straight through. Export needs the actual row array, one level deeper.
  const productRows = data?.data?.data ?? [];

  const handleExportExcel = () => {
    exportToExcel(productRows, LIST, setExcelLoading, exportColumns, true);
  };

  const printPdf = () => {
    const header = [
      'Product Name',
      'SKU',
      'Category',
      'UOM',
      'Base Price',
      'Sale Price',
      'Reorder Qty',
      'On Hand',
      'Reserved',
      'Available',
      'Available in SO',
      'Available in PO'
    ].map((text) => ({ text, bold: true, fillColor: '#eeeeee' }));

    const rows = productRows.map((item) => Object.values(exportColumns(item)));

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: {
              headerRows: 1,
              // One '*' per header — must stay in lockstep with the header
              // array above (now 12 columns).
              widths: Array(12).fill('*'),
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
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            <div className="d-flex justify-content-end align-items-center gap-2 mt-3 me-3">
              <CommonTooltip text={'List'}>
                <button
                  type="button"
                  onClick={() => setViewMode(VIEW_MODE.LIST)}
                  aria-pressed={isListView}
                  className={`btn shadow sharp ${
                    isListView ? 'btn-primary' : 'btn-outline-primary'
                  }`}>
                  <BsListUl className="fs-3" />
                </button>
              </CommonTooltip>

              <CommonTooltip text={'Tiles'}>
                <button
                  type="button"
                  onClick={() => setViewMode(VIEW_MODE.TILES)}
                  aria-pressed={!isListView}
                  className={`btn shadow sharp me-1 ${
                    isListView ? 'btn-outline-primary' : 'btn-primary'
                  }`}>
                  <BsGrid3X3GapFill className="fs-3" />
                </button>
              </CommonTooltip>

              {hasDownloadPermission && (
                <>
                  <CommonTooltip text={'PDF'}>
                    <button
                      type="button"
                      onClick={printPdf}
                      className="btn btn-success shadow sharp me-1"
                      disabled={isLoading}>
                      <BsFiletypePdf className="fs-3" />
                    </button>
                  </CommonTooltip>

                  <CommonTooltip text={'Excel'}>
                    <button
                      type="button"
                      onClick={handleExportExcel}
                      className="btn btn-info shadow sharp me-1"
                      disabled={isLoading || excelLoading}>
                      <SiMicrosoftexcel className="fs-3" />
                    </button>
                  </CommonTooltip>
                </>
              )}
            </div>

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {!hasViewPermission && <UnauthorizedError />}

              {hasViewPermission && isListView && (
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
              )}

              {hasViewPermission && !isListView && (
                <ProductTiles
                  products={productRows}
                  isLoading={isLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  totalPages={data?.data?.totalPages}
                  onView={handleView}
                  onEdit={handleEdit}
                  canEdit={hasUpdatePermission}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {formMode &&
        (formMode === 'view'
          ? hasViewPermission
          : hasAddPermission || hasUpdatePermission) && (
          <ProductFormModal
            show
            mode={formMode}
            record={selectedRow}
            onClose={closeForm}
            onSaved={handleSaved}
          />
        )}
    </>
  );
};

export default ProductManagementInfo;
