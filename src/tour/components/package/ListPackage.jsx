import React, { Fragment } from 'react'
import { CustomTourTableClient } from '../common/CustomTourTableClient'
import { PackageListColumns } from '../common/TableColumnsHelper'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import { useNavigate } from 'react-router-dom'

const ListPackage = () => {
  const navigate = useNavigate()
  const { data, isLoading, refetch } = useTourQuery(
    ['package_list'],
    `/tourPackages`
  )
  return (
    <Fragment>
      <PageTitle
        activeMenu={'Package List'}
        motherMenu="Package"
        pageContent={'Package List : Package'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={PackageListColumns}
        data={data}
        title="Package List"
      />
    </Fragment>
  )
}

export default ListPackage
