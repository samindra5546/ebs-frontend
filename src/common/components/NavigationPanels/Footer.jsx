import React from 'react';

const Footer = () => {
  let d = new Date();
  return (
    <div className="footer out-footer">
      <div className="copyright">
        <p>
          Copyright © Designed &amp; Developed by USB-Fintech {d.getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default Footer;
