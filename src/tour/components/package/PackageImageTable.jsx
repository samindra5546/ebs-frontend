import React from 'react'
import { Table } from 'react-bootstrap'
import { useFieldArray } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import useUrlPagination from '../../../hooks/useUrlPagination'
import PackageImageTableRows from './PackageImageRow.component'
import { useTourQuery } from '../../tour-api/tourQueryClient'

// const TAUSHIK_BHAI_API = 'http://192.168.168.144:8089/api/v1'

function PackageImageTable({
	control,
	watch,
	setValue,
	packageContent = [],
	index,
	name = 'image',
	errors
}) {
	const { fields, append, remove } = useFieldArray({
		control,
		name
	})

	const { rollbackPageByRecords } = useUrlPagination()

	const {
		isSuccess: isSuccessCityList,
		isLoading: isLoadingCityList,
		isError: isErrorCityList,
		error: errorCityList,
		refetch: refetchCityList,
		data: allImagePosition
	} = useTourQuery(['city_list'], `/locations/position/dropDown`, {
		onSuccess: (data) => {
			rollbackPageByRecords(data?.totalRecords)
		}
	})

	return (
		<div>
			<h3>Package Image Upload</h3>
			<hr />
			<Table responsive className="form-table">
				<thead>
					<tr>
						<th>Select Image</th>
						{/* <th>Title </th> */}
						<th>Position</th>
						<th>Status</th>
						<th
							style={{
								width: '5%'
							}}>
							<div>
								<button
									type="button"
									className="btn btn-success"
									onClick={() => {
										append({})
									}}>
									+ Add Image
								</button>
							</div>
						</th>
					</tr>
				</thead>
				<tbody>
					{fields?.map((item, index, arr) => {
						return (
							<PackageImageTableRows
								allImagePosition={allImagePosition}
								disableDelete={false}
								key={item?.id}
								index={index}
								control={control}
								remove={remove}
								watch={watch}
								setValue={setValue}
								image={packageContent}
								name={name}
								errors={errors}
							/>
						)
					})}
				</tbody>
			</Table>
		</div>
	)
}

export default PackageImageTable
