import React from 'react';
import PropTypes from 'prop-types';

const CustomTag = ({
  count,
  type,
  key,
  label,
  isActive = false,
  onClick,
  onDelete
}) => {
  return (
    <div
      className={`border border-rounded rounded overflow-hidden d-flex justify-content-between align-items-center user-select-none c-pointer ${
        isActive ? 'bg-primary' : ''
      }`}>
      <div
        className={`px-2 d-flex align-items-center gap-2 h-100 w-100`}
        role="button"
        onClick={() => onClick && onClick(key, type)}>
        <span
          className={`rounded-circle d-flex justify-content-center align-items-center ${
            isActive ? 'bg-white' : 'bg-light'
          }`}
          style={{
            width: '1.45rem',
            height: '1.45rem',
            fontSize: '0.8rem'
          }}>
          {count > 99 ? '99+' : count}
        </span>
        <span className={isActive ? 'text-white' : ''}>{label}</span>
      </div>
      <span
        className="py-2 bg-danger text-white"
        style={{
          fontSize: '0.7rem',
          paddingLeft: '0.7rem',
          paddingRight: '0.7rem'
        }}
        role="button"
        onClick={() => onDelete && onDelete(key, type)}>
        <i className="fa-solid fa-x"></i>
      </span>
    </div>
  );
};

export default CustomTag;

CustomTag.propTypes = {
  isActive: PropTypes.bool,
  count: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  type: PropTypes.string,
  key: PropTypes.string,
  onClick: PropTypes.func,
  onDelete: PropTypes.func
};

