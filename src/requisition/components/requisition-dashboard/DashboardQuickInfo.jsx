import React, { Fragment } from 'react'
import { Card } from 'react-bootstrap';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';

function DashboardQuickInfo({ quickItemList }) {
  return (
    <div
      className='m-3 mx-4 mb-0'
      style={{
        maxWidth: 'fit-content'
      }}>
      <Card
        style={{
          border: '1px dashed rgba(0, 0, 0, 0.15)',
          borderRadius: 7,
          marginBottom: 0,
          height: 'auto'
        }}
      >
        <Card.Header
          className='px-3 py-2 justify-content-end align-items-center gap-2'
        >
          <span>📆</span>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 500
            }}>
            {formatDatewithMonth(new Date())}
          </span>
        </Card.Header>

        <Card.Body className='px-3 py-2 h-auto'>
          <div className="d-flex flex-column">
            {quickItemList?.map((quickItem) => (
              <div
                key={quickItem?.id}
                className='d-flex justify-content-between align-items-center gap-5'
              >
                <div
                  className="flex-auto"
                  style={{
                    fontSize: 16,
                    lineHeight: '28px'
                  }}>
                  {quickItem?.label}
                </div>
                <div
                  className="flex-1"
                  style={{
                    fontSize: 16,
                    fontWeight: 500
                  }}
                >
                  {quickItem?.value}
                </div>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}

export default DashboardQuickInfo