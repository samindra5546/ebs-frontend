import React from 'react';

const Footer = () => {
  let d = new Date();
  return (
    <div className="footer out-footer">
      <div className="copyright">
        <p>
          Copyright © Designed &amp; Developed by{' '}
          <a href="https://technonext.com/" target="_blank" rel="noreferrer">
            TechnoNext
          </a>{' '}
          {d.getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default Footer;
