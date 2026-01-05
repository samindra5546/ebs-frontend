import React from 'react';

const Counter = ({ title, value, icon = 'alt alt-pen' }) => {
  return (
    <div className="d-flex align-items-center gap-3 bg-white rounded px-3 py-2">
      <div className="icon bg-primary-light p-2 rounded">
        {typeof icon === 'string' ? (
          <i className={`${icon} fs-1 text-dark`} />
        ) : (
          icon
        )}
      </div>
      <div className="content">
        <p className="text-dark fs-5 m-0">{title}</p>
        <p className="text-dark fs-2 fw-bold tracking-wide m-0">{value}</p>
      </div>
    </div>
  );
};

export default Counter;

