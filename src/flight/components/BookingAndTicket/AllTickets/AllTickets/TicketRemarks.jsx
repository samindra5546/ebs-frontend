import React from 'react';

const TicketRemarks = ({ type, content }) => {
  const alertClasses = {
    booking: 'alert-primary',
    escalated: 'alert-dark',
    payment: 'alert-info',
    reissue: 'alert-primary',
    refund: 'alert-dark',
    ticket: 'alert-info'
  };

  if (!content) return null;

  return (
    <p
      className={`alert ${alertClasses[type]} py-1 px-2 mt-2 rounded-0`}
      role="alert">
      {type.charAt(0).toUpperCase() + type.slice(1)} Remarks: &nbsp;{content}
    </p>
  );
};

export default TicketRemarks;

