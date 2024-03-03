import React, { Fragment } from 'react'
import { Card } from 'react-bootstrap';

import styles from "./DashboardQuickInfo.module.css"

function DashboardQuickInfo({ statusData, onClick }) {
  const statusNames = {
    'pending': "Pending",
    'approved': "Approved",
    'rejected': "Rejected",
    'sentBack': "Sent Back",
  }

  const status_code = {
    pending: 1,
    approved: 2,
    rejected: 3,
    sentBack: 4,
    sendForApproval: 5
  };
  
  const statusDataList =  Object.keys(statusData ?? {}) ?? [];

  // console.log('statusData: ', statusData);
  // console.log('statusDataList: ', statusDataList);
  

  return (
    <div
      className='mx-4 mb-0'>
      <Card>
        <Card.Body>
          <div className="d-flex flex-wrap gap-3">
            {statusDataList?.map((item, i) => (
              <div key={i} className={`${styles.pointer} ${styles[item]} d-flex flex-column flex-grow-1 p-3 text-center`} onClick={() => onClick(status_code[item])}>
                <span className='fs-4'>{statusData[item]}</span>
                <strong>{statusNames[item]}</strong>
              </div>))}
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}

export default DashboardQuickInfo