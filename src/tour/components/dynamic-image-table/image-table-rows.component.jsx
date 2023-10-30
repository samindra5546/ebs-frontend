import React, { useCallback, useState } from 'react'
import { Controller } from 'react-hook-form'
import TourImageDropzone from './TourImageDropzone'
import { set } from 'nprogress'
import Select from 'react-select'

function ImageTableRows({
	allImagePosition,
	index,
	disableDelete = true,
	control,
	remove,
	getValues,
	watch,
	errors,
	setValue,
	register,
	parentIndex,
	image = []
}) {
	// const [imageIndex, setImageIndex] = useState(0)

	const imageWatch = watch(`imageList.${parentIndex}.${index}.file`)
	const positionWatch = watch(
		`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`
	)

	const [selected, setSelected] = useState(() => {
		return {}
	})

	const changeHandler = (type, values) => {
		setSelected((prev) => ({
			...prev,
			[type]: values
		}))
	}

	// const filterPosition = (pix) => {
	// 	const positionArray = getValues(
	// 		`pointsOfInterests.${pix}.pointsOfInterestContents.`
	// 	)
	// 	console.log(positionArray?.map((item) => item.position).includes(2))
	// 	return [positionArray?.map((item) => item.position)].includes(2)
	// }

	const filterPosition = useCallback((pix) => {
		const positionArray = getValues(
			`pointsOfInterests.${pix}.pointsOfInterestContents.`
		)
		console.log(positionArray?.map((item) => item.position).includes(2))
		return [positionArray?.map((item) => item.position)].includes(2)
	}, [])

	return (
		<div key={index} className="mb-1">
			<div className="row border border rounded">
				<div className="form-group mb-5 col-lg-6">
					<label className="col-lg-12 col-form-label" htmlFor="">
						Select Image
						<span className="text-danger ps-1">*</span>
					</label>
					<div className="col-lg-12">
						<TourImageDropzone
							index={index}
							parentIndex={parentIndex}
							control={control}
							// lenghtInfo={'(Width: 240px X Height: 88px)'}
							aspectRatioInfo={'350/150'}
							//  widthInfo={"500px"}
							registerName={`imageList.${parentIndex}.${index}.file`}
							register={register}
							setValue={setValue}
							acceptType={{
								'image/jpeg': [],
								'image/png': [],
								'image/webp': [],
								'image/svg': ['.svg']
							}}
						/>
					</div>
				</div>
				<div className="form-group mb-5 col-lg-6">
					<div className="mb-2">
						<label className="col-lg-12 col-form-label" htmlFor="position">
							Select Position
							{imageWatch == (undefined || null || '') ? (
								''
							) : (
								<span className="text-danger mx-1">*</span>
							)}
							<span className="text-danger ps-1">*</span>
						</label>
						<div className="col-lg-12">
							<Controller
								control={control}
								name={`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`}
								render={({ field: { onChange }, fieldState: { error } }) => (
									<>
										<Select
											// inputRef={ref}

											options={allImagePosition}
											getOptionLabel={(option) => option?.name}
											getOptionValue={(option) => option?.id}
											isOptionDisabled={(option) =>
												filterPosition(parentIndex) && option.name === 'COVER'
											}
											onChange={(e) => {
												onChange(e)
												setValue(
													`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`,
													e.id
												)
											}}
											// value={selectedCountry ?? null}
											classNamePrefix="select"
											placeholder="Select one"
											style={{
												lineHeight: '40px',
												// color: '#7e7e7e',
												paddingLeft: ' 15px'
											}}></Select>
										{/* <select
											className={`form-select ${
												error?.message ? 'border-danger' : ''
											}`}
											onChange={(e) => {
												onChange(e)

												changeHandler(
													`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`,
													e.target.value
												)
											}}>
											<option value={''} hidden>
												Select one
											</option>
											{allImagePosition
												?.filter((item) => {
													if (!!filterPosition(parentIndex)) {
														return item.id !== '2'
													}
													return true
												})
												.map(({ name, id }) => (
													<option value={id} key={id}>
														{name}
													</option>
												))}
										</select> */}
										{/* {errors && (
											<p className="text-danger m-0">
												{
													errors?.pointsOfInterests[parentIndex]
														?.pointsOfInterestContents[index]?.position?.message
												}
											</p>
										)} */}
										{/* {imageWatch != (undefined || null) &&
										positionWatch == (undefined || '') ? 
											(
											<span className="text-danger">
												Please Select Image Position
											</span>
										)
										: "" } */}
									</>
								)}
							/>
						</div>
					</div>
					<div className="mb-3">
						<label className="col-lg-12 col-form-label" htmlFor="videoLink">
							Video Link
						</label>
						<div className="col-lg-12">
							<input
								type="text"
								className="form-control"
								placeholder="Enter Video Link"
								{...register(
									`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.videoLink`
								)}
							/>
						</div>
					</div>
					<div className="d-flex justify-content-end">
						<button
							className="btn btn-danger"
							disabled={disableDelete}
							onClick={() => {
								let imageList = getValues('imageList')
								let poiImages = imageList[parentIndex]
								poiImages.splice(index, 1)
								remove(index)
							}}>
							<i className="fa fa-trash px-2"></i>
							Image
						</button>
					</div>
				</div>
			</div>
		</div>

		//
	)
}

export default ImageTableRows
