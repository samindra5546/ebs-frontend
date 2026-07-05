import React from 'react';
import CopyrightNotice from '../CopyrightNotice';

const Footer = () => {
  return (
    <div className="footer out-footer">
      <div className="copyright">
        <CopyrightNotice variant="footer" />
      </div>
    </div>
  );
};

export default Footer;
