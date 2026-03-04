import React from 'react';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';

const PaymentReceiptReportPreview = ({ params }) => {
  const { data, isLoading: prDataLoading } = useGET(
    API.GetPaymentReceipt,
    params,
    Boolean(Object.values(params).length)
  );

  return <div>PaymentReceiptReportPreview</div>;
};

export default PaymentReceiptReportPreview;

