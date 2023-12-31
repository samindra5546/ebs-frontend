import React from 'react'

const TableDataLoader = ({ colSpan }) => {
  return (
    <tr>
      <td colSpan={colSpan ?? 3}>
        <div className='w-100 d-flex justify-content-center align-items-center gap-3 p-3 text-center'>

          <div className="spinner-border text-primary" role="status">
          </div>

          <span className="d-inline-block p-1" style={{ fontSize: '16px', color: "#9568ff" }}>
            Loading...
          </span>
        </div>
      </td>
    </tr>
  )
}

export default TableDataLoader