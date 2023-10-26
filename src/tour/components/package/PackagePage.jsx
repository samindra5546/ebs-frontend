import React, { Fragment, useState } from 'react'
import { ListPackage } from './ListPackage'
import CreateOrEditPackage from './CreateOrEditPackage'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'

const PackagePage = () => {
	const [mode, setMode] = useState('list')
	const [packageId, setPackageId] = useState(null)
	const handleMode = (modeName) => {
		setMode(modeName)
	}

	/**
	 * handleUpdate
	 * @param {number} id
	 */
	const handleUpdate = (id) => {
		setPackageId(id)
		setMode('update')
	}
	return (
		<Fragment>
			<PageTitle
				activeMenu={
					mode === 'list' ? 'Package List' : 'Package List / Package Creation'
				}
				motherMenu="Package"
				pageContent={mode === 'list' ? 'Package List' : 'Package'}
			/>
			<div className="d-flex justify-content-end mb-4">
				<button
					className="btn btn-secondary"
					onClick={() => handleMode(mode === 'list' ? 'create' : 'list')}>
					{mode === 'list' ? 'Create' : 'Back to List'}
				</button>
			</div>
			{mode === 'list' ? (
				<ListPackage handleMode={handleMode} handleUpdate={handleUpdate} />
			) : (
				<CreateOrEditPackage
					handleMode={handleMode}
					mode={mode}
					packageId={packageId}
				/>
			)}
		</Fragment>
	)
}

export default PackagePage
