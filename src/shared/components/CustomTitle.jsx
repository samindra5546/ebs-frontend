import React from 'react';

const CustomTitle = ({
  variant = 3,
  isShowUnderline = false,
  color = 'dark',
  children
}) => {
  const HeaderTag = `h${variant}`;
  return (
    <HeaderTag
      className={`text-${color} ${isShowUnderline ? 'border-bottom' : ''}`}>
      {children}
    </HeaderTag>
  );
};

export default CustomTitle;

