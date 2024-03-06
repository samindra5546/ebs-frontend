import React from 'react'
import { Card } from 'react-bootstrap';

import styles from "./DashboardQuickInfo.module.css"
import { STATUS_NAME_REF, STATUS_CODE_REF } from './../../utils/statusNameCode';

function DashboardQuickInfo({ statusData, onClick }) {
  
  const statusDataList =  Object.keys(statusData ?? {}) ?? [];  

  return (
    <div
      className='mx-4 mb-0'>
      <Card>
        <Card.Body>
          <div className="d-flex flex-wrap gap-3">
            {statusDataList?.map((item, i) => (
              <div
                key={i}
                className={`${styles.pointer} ${styles[item]} d-flex flex-column flex-grow-1 flex-1 p-3 text-center`}
                onClick={() => onClick(STATUS_CODE_REF[item])}>
                <span className='fs-4'>{statusData[item]}</span>
                <span className='fs-5'>{STATUS_NAME_REF[item]}</span>
              </div>))}
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}

export default DashboardQuickInfo