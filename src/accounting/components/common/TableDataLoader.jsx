import React from 'react'
import Loading from './Loading'

const TableDataLoader = ({ colSpan }) => {
  return (
    <tr>
      <td colSpan={colSpan ?? 3}>
        <Loading/>
      </td>
    </tr>
  )
}

export default TableDataLoader