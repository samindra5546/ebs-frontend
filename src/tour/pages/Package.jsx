import React, { Fragment, useState } from 'react'
import { ListPackage } from '../components/package/ListPackage'
import CreateOrEditPackage from '../components/package/CreateOrEditPackage'

const Package = () => {
	const [mode, setMode] = useState('list')
	const [packageId, setPackageId] = useState(null)
	const handleMode = (modeName) => {
		console.log('clicked in handle mode')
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

export default Package
