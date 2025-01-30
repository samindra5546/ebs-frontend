import React from 'react';
import { useParams } from 'react-router-dom';

const CRMSupportResponse = () => {
  const { id } = useParams();
  return <div>this is crm support {id}</div>;
};

export default CRMSupportResponse;

