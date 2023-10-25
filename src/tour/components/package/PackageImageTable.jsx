import React from 'react'
import { Table } from 'react-bootstrap'
import { Controller, useFieldArray } from 'react-hook-form'
import useUrlPagination from '../../../hooks/useUrlPagination'
import PackageImageTableRows from './PackageImageRow.component'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import FormLabel from '../common/FormLabel'
import PackageTourImageDropzone from './PackageTourImageDropzone'
import { toast } from 'react-toastify'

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
			{fields?.map((item, index, arr) => {
				return (
					<div className="card p-3 mb-4 rounded" key={index}>
						<div className="row">
							<div className="col-6">
								<FormLabel title="Select Image" required />
								<PackageTourImageDropzone
									control={control}
									lengthInfo={'(Width: 240px X Height: 88px)'}
									aspectRatioInfo={'450/200'}
									widthInfo={'350px'}
									registerName={`${name}.${index}.file`}
									maxSize={2}
									setValue={setValue}
								/>
								{errors?.[name]?.[index]?.file && (
									<p className="text-danger m-0">
										{errors?.[name]?.[index]?.file?.message}
									</p>
								)}
							</div>
							<div className="col-6 d-flex justify-content-between align-items-center">
								<div className="controller d-flex align-items-center gap-5">
									<div>
										<FormLabel title="Position" />
										<Controller
											control={control}
											name={`${name}.${index}.position`}
											render={({ field, fieldState: { error } }) => (
												<>
													<select
														className={`form-select px-4 ${
															error?.message ? 'border-danger' : ''
														}`}
														id="imagePosition-id"
														name={`${name}.${index}.imagePosition`}
														{...field}>
														<option value={''} hidden>
															Select one
														</option>
														{allImagePosition?.map(({ name = '', id = '' }) => (
															<option value={id} key={id}>
																{name}
															</option>
														))}
													</select>
												</>
											)}
										/>
									</div>
									<div>
										<FormLabel title="Status" />
										<div className="form-check form-switch">
											<Controller
												control={control}
												name={`${name}.${index}.isActive`}
												render={({ field, fieldState: { error } }) => (
													<input
														{...field}
														className="form-check-input"
														type="checkbox"
														role="switch"
														id={`${name}.${index}.isActive`}
														defaultChecked={field?.value}
													/>
												)}
											/>
										</div>
									</div>
								</div>
								<div className="actions">
									<button
										className="btn btn-danger"
										disabled={fields?.length === 1}
										onClick={() =>
											fields?.length > 1
												? remove(index)
												: toast.warn('At last one image required!')
										}>
										<i className="fa fa-trash"></i>
									</button>

									{fields?.length - 1 == index && (
										<button
											type="button"
											className="btn btn-success ms-2"
											onClick={() => {
												append({
													isActive: true
												})
											}}>
											+ Add Image
										</button>
									)}
								</div>
							</div>
						</div>
					</div>
				)
			})}
		</div>
	)
}

export default PackageImageTable
