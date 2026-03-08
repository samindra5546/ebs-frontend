import React from 'react';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import DataTable from '../../../components/common/DataTable/DataTable';
import amountFormatter from '../../../utils/other-text';
import { Col, Row } from 'react-bootstrap';

const PaymentReceiptReportPreview = ({ params = {} }) => {
  const {
    data: {
      data: {
        receipts = [],
        payments = [],
        opening = [],
        closing = [],
        totalReceipt = '',
        totalPayment = ''
      } = {}
    } = {},
    isLoading: prDataLoading
  } = useGET(
    API.GetPaymentReceipt,
    params,
    Boolean(Object.values(params).length)
  );

  const RECEIPT_ARR = [...opening, ...receipts];
  const PAYMENT_ARR = [...payments, ...closing];

  const columns = [
    {
      header: '',
      accessorKey: 'sl',
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      meta: { hideInToggler: true }
    },
    {
      header: 'Particulars',
      id: 'particulars',
      accessorFn: (row) =>
        [row.accountNo, row.accountName].filter(Boolean).join(' '),
      cell: ({ row }) => {
        const { accountNo, accountName } = row.original;
        return accountName ? `${accountNo} - ${accountName}` : accountNo;
      },
      enableColumnFilter: true,
      enableSorting: false,
      filterFn: 'customFilter',
      size: 150
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      cell: ({ getValue }) => amountFormatter(Math.abs(getValue())),
      enableColumnFilter: true,
      enableSorting: false,
      filterFn: 'customFilter',
      meta: { align: 'right' }
    }
  ];

  return (
    <Row>
      <Col lg={6} className="p-0 m-0">
        <p className="text-center fw-bold fs-3">Receipt</p>
        <DataTable
          columns={columns}
          data={RECEIPT_ARR ?? []}
          isTree={true}
          childKey="subTrees"
          isLoading={Boolean(Object.values(params).length) && prDataLoading}
          canPaginate={false}
          showColFilter={true}
          showColVisibilitySetting={false}
          // onFilteredDataChange={handleFilteredDataChange}
          // actionIcons={actionIcons}
          isHeaderSticky
          isExpanded={true}
          rowClassName={(original) => {
            if (original?.isParent?.toLowerCase() === 'p') return 'fw-bold';
            // if (original?.accLevel === 4) return 'fst-italic';
          }}
          footerRows={[
            {
              particulars: 'Grand Total: ',
              amount: amountFormatter(totalReceipt)
            }
          ]}
        />
      </Col>
      
      <Col lg={6} className="p-0 m-0">
        <p className="text-center fw-bold fs-3">Payment</p>
        <DataTable
          columns={columns}
          data={PAYMENT_ARR ?? []}
          isTree={true}
          childKey="subTrees"
          isLoading={Boolean(Object.values(params).length) && prDataLoading}
          canPaginate={false}
          showColFilter={true}
          showColVisibilitySetting={false}
          // onFilteredDataChange={handleFilteredDataChange}
          // actionIcons={actionIcons}
          isHeaderSticky
          isExpanded={true}
          rowClassName={(original) => {
            if (original?.isParent?.toLowerCase() === 'p') return 'fw-bold';
            // if (original?.accLevel === 4) return 'fst-italic';
          }}
          footerRows={[
            {
              particulars: 'Grand Total: ',
              amount: amountFormatter(totalPayment)
            }
          ]}
        />
      </Col>
    </Row>
  );
};

export default PaymentReceiptReportPreview;

