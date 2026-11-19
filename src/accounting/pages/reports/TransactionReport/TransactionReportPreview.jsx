// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { BsFiletypePdf } from 'react-icons/bs';
import { FaEye } from 'react-icons/fa';
import { SiMicrosoftexcel } from 'react-icons/si';
import Select from 'react-select';

// --- @accounting module ---
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import General from '../Details/General';

const PDFoptions = [
  { label: `One report per page`, value: 'yes' },
  { label: `Multiple report per page`, value: 'no' }
];

const TransactionReportPreview = ({
  transactionReportsDataFromAPI,
  transactionReportsLoading,
  hasSubmittedFilter,
  page,
  size,
  setPage,
  setSize,
  excelLoading,
  handleExport,
  handlePdfDownload,
  onFilteredDataChange,
  totalRecords: totalRecordsProp,
  currencyCode
}) => {
  const [showInSinglePage, setShowInSinglePage] = useState(PDFoptions[0]);
  const [transactionId, setTransactionId] = useState('');
  const [show, setShow] = useState(false);

  const transformedData = useMemo(
    () => transactionReportsDataFromAPI?.data?.data ?? [],
    [transactionReportsDataFromAPI?.data?.data]
  );

  const subTotal = transactionReportsDataFromAPI?.data?.subTotal;
  const grandTotal = transactionReportsDataFromAPI?.data?.grandTotal;
  const totalPages = transactionReportsDataFromAPI?.data?.totalPages;
  const totalRecords =
    totalRecordsProp ?? transactionReportsDataFromAPI?.data?.totalRecords;

  const transactionColumns = useMemo(
    () => [
      {
        id: 'sl',
        header: 'SL',
        size: 50,
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => row.index + 1 + size * (page - 1)
      },
      {
        header: 'Voucher Number',
        accessorKey: 'documentNumber',
        filterFn: 'customFilter'
      },
      {
        header: 'Voucher Type',
        accessorKey: 'voucherCategoryName'
      },
      {
        // Shows the account, not the voucher narration. Combined via
        // accessorFn (rather than a precomputed field) because this preview
        // renders the API rows straight through with no mapping step. The
        // explicit `id` matters: it is what column filters key on, and
        // TransactionReport.jsx's pdfColumnValueGetters must use the same id
        // and the same combination or a Particular filter is silently dropped
        // from the PDF export.
        // filter(Boolean) so a row missing either half renders "Cash" or ""
        // instead of "Cash (undefined)".
        header: 'First Account Name',
        id: 'accName',
        accessorFn: (row) =>
          [row?.accName, row?.accountNo && `(${row.accountNo})`]
            .filter(Boolean)
            .join(' '),
        filterFn: 'customFilter'
      },
      // {
      //   header: 'Booking Code',
      //   accessorKey: 'bookingCode'
      // },
      // {
      //   header: 'Reference Code',
      //   accessorKey: 'referenceCode'
      // },
      {
        header: 'Entry Date',
        accessorKey: 'entryDate',
        cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
        filterFn: 'dateFilter',
        size: 100
      },
      {
        header: 'Posting Date',
        accessorKey: 'postedDate',
        cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
        filterFn: 'dateFilter',
        size: 100
      },
      {
        header: 'Voucher Date',
        accessorKey: 'transDate',
        cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
        filterFn: 'dateFilter',
        size: 120
      },
      {
        header: 'Transaction Amount',
        id: 'debitAmount',
        accessorKey: 'total',
        cell: ({ getValue }) => amountFormatter(getValue() || ''),
        meta: {
          align: 'right'
        }
      },
      {
        header: 'Data Source',
        accessorKey: 'dataSourceName',
        size: 80
      }
    ],
    [page, size]
  );

  const footerRows = useMemo(
    () => [
      {
        transDate: 'Sub Total:',
        debitAmount: amountFormatter(subTotal) ?? ''
      },
      {
        transDate: 'Grand Total:',
        debitAmount: amountFormatter(grandTotal) ?? ''
      }
    ],
    [subTotal, grandTotal]
  );

  const actionIcons = useMemo(
    () => [
      {
        icon: <FaEye color="white" size={16} />,
        handler: (item) => {
          setTransactionId(item?.id);
          setShow(true);
        },
        isShow: () => true,
        bgColor: 'btn-success',
        tooltip: 'View'
      }
    ],
    []
  );

  return (
    <>
      <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
        <CommonTooltip text={'Excel'}>
          <button
            onClick={handleExport}
            className={`btn btn-info shadow sharp me-1`}
            disabled={excelLoading}>
            <SiMicrosoftexcel className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'All'}>
          <button
            onClick={() => handlePdfDownload(showInSinglePage?.value)}
            className={`btn btn-success shadow sharp me-1`}
            disabled={!(totalRecords > 0)}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>

        <Select
          classNamePrefix="select"
          isSearchable={false}
          menuPlacement="auto"
          options={PDFoptions}
          value={showInSinglePage}
          onChange={setShowInSinglePage}
          styles={{
            control: (base, state) => ({
              ...base,
              boxShadow: state.isFocused ? 'none' : base.boxShadow,
              borderColor: state.isFocused
                ? 'var(--focus-highlight)'
                : base.borderColor
            }),
            menu: (base) => ({ ...base, zIndex: 9999 })
          }}
        />
      </div>

      <DataTable
        columns={transactionColumns}
        data={transformedData}
        page={page}
        size={size}
        setPage={setPage}
        setSize={setSize}
        isLoading={hasSubmittedFilter && transactionReportsLoading}
        totalPages={totalPages}
        totalRecords={totalRecords}
        footerRows={footerRows}
        actionIcons={actionIcons}
        isHeaderSticky={true}
        isFooterSticky={true}
        onFilteredDataChange={onFilteredDataChange}
      />

      {!!transactionId && (
        <General
          show={show}
          handleClose={() => setShow(false)}
          id={transactionId}
          status={'both'}
          // General omits this when it matches the active branch's currency.
          currencyCode={currencyCode}
        />
      )}
    </>
  );
};

export default TransactionReportPreview;
