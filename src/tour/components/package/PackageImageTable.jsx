import React from 'react'
import { useFieldArray } from 'react-hook-form'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import { ImageItem } from './ImageItem'

function PackageImageTable({
	control,
	watch,
	setValue,
	name = 'image',
	errors
}) {
	const { fields, append, remove } = useFieldArray({
		control,
		name
	})

	const handleRemove = (index) => {
		console.log({ index })
		remove(index)
	}

	const { rollbackPageByRecords } = useUrlPagination()

	//getting all image positions
	const {
		isLoading: allImagePositionsLoading,
		data: allImagePosition = [],
		refetch
	} = useTourQuery(
		[`image_position_dropdown`],
		`/locations/position/dropDown`,

		{
			onSuccess: (data) => {
				rollbackPageByRecords(data?.totalElements)
			}
		}
	)

	return (
		<div>
			<h3>Package Image Upload</h3>
			<hr />
			{fields?.map((item, index) => {
				return (
					<ImageItem
						key={item.id}
						name={name}
						control={control}
						errors={errors}
						index={index}
						handleRemove={handleRemove}
						append={append}
						setValue={setValue}
						allImagePosition={allImagePosition}
						fieldsLength={fields?.length}
					/>
				)
			})}
		</div>
	)
}

export default PackageImageTable
