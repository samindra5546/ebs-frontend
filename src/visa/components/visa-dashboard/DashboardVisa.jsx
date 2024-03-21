import React from 'react';
import { Link } from 'react-router-dom';
import { useVisaQuery } from '../../visa-api/visaQueryClient';

export const DashboardVisa = () => {
  const { data: dataDashboard } = useVisaQuery('dashboard', `/dashboard`);

  return (
    <div className="row">
      <div className="col-lg-4">
        <div className="card p-4" style={{ borderRadius: '30px' }}>
          <h3>Visa Pending Service Inquiry</h3>
          <div className="row">
            <div className="col-5 mt-2">
              <Link to="/visa-inquiry-list">
                <h2 className="p-0">
                  <u>{dataDashboard?.inquiryCount}</u>
                </h2>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

