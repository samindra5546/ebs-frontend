import React, {Fragment, useRef, useState} from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import ChildPolicyTable from "./ChildPolicyTable";
import * as yup from "yup";
import {useMutation, useQuery} from "@tanstack/react-query";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import globalAxiosInstance from "../../../helper/axiosInterceptor";

const allChildPolicyTemp = [
	{
		id: 1,
		title: 'Child Policy 1',
		description: 'Child Policy Description 1',
		typeId: 1,
		typeName: 'policy-1',
		maxAge: 12,
		feePercentage: 30,
		isActive: true
	},
	{
		id: 2,
		title: 'Child Policy 2',
		description: 'Child Policy Description 2',
		typeId: 2,
		typeName: 'policy-2',
		maxAge: 12,
		feePercentage: 30,
		isActive: true
	},
	{
		id: 3,
		title: 'Child Policy 3',
		description: 'Child Policy Description 3',
		typeId: 3,
		typeName: 'policy-3',
		maxAge: 12,
		feePercentage: 30,
		isActive: false
	}
];

const ChildPolicy = () => {
	const inputFormRef = useRef(null);
	const {page, size, searchParam, setPage, setSize, rollbackPageByRecords} = useUrlPagination();
	const [childPolicyId, setChildPolicyId] = useState("");
	const [singleChildPolicy, setSingleChildPolicy] = useState({});

	const {
		data: allChildPolicy,
		isLoading: allChildPolicyLoading,
		refetch,
	} = useQuery(
		[
			`/api/ChildPolicy/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
		],

		{
			onSuccess: ({ data = {} }) => {
				rollbackPageByRecords(data?.totalRecords);
			},
		},
	);

	const typeDataTemp = [
		{id: 1, name: 'policy-1'},
		{id: 2, name: 'policy-2'},
		{id: 3, name: 'policy-3'}
	];
	const typeData = typeDataTemp?.map((item = {}) => `${item?.id}`);

	const cpSchema = yup
		.object({
			title: yup
				.string()
				.trim()
				.required("Policy name is required")
				.max(100, "Policy name should be less than 100 characters"),
			description: yup
				.string()
				.trim()
				.required("Policy description is required")
				.max(1000, "Policy description should be less than 1000 characters"),
			typeId: yup
				.mixed()
				.oneOf(typeData ?? [], "Choose a Type")
				.required("Policy name is required"),
			maxAge: yup
				.number()
				.required("Max age is required")
				.typeError("Must be a number")
				.min(0, "Age must be negative")
				.max(12, "Max age cannot exceed 12 years"),
			feePercentage: yup
				.number()
				.required("Fee percentage is required")
				.typeError("Must be a number")
				.min(0, "Fee percentage cannot be negative")
				.max(100, "Fee percentage cannot exceed 100%"),
		})
		.required();

	const { mutate: cpAddMutate, isLoading: cpLoading } = useMutation(
		(payload) =>
			mutationToaster(globalAxiosInstance.post("/api/ChildPolicy/Add", payload)),
		{
			onSuccess: () => {
				reset();
				refetch();
			},
		},
	);

	const { mutate: cpUpdateMutate, isLoading: cpUpdateLoading } =
		useMutation(
			(payload) =>
				mutationToaster(
					globalAxiosInstance.put("/api/ChildPolicy/Update", payload),
				),
			{
				onSuccess: () => {
					refetch();
					reset();
					setChildPolicyId("");
					setSingleChildPolicy(null);
				},
			},
		);

	const {
		register,
		handleSubmit,
		setValue,
		setFocus,
		reset,
		clearErrors,
		formState: { errors },
	} = useForm({
		mode: "all",
		resolver: yupResolver(cpSchema),
	});

	const onSubmit = (data) => {
		console.log(data)
		// if (singleChildPolicy?.id) {
		// 	cpUpdateMutate({
		// 		...singleChildPolicy,
		// 		...data,
		// 	});
		// } else {
		// 	cpAddMutate({
		// 		...data
		// 	});
		// }
	};

	const cpUpdateHandler = (data) => {
		setChildPolicyId(data?.id);
		setSingleChildPolicy(data);
		singleUpdate(data);
		window.scrollTo({
			behavior: "smooth",
			top: inputFormRef.current?.offsetTop,
		});
	};

	const singleUpdate = (data) => {
		clearErrors();
		setValue("title", data.title);
		setValue("description", data.description);
		setValue("typeId", `${data.typeId}`);
		setValue("maxAge", data.maxAge);
		setValue("feePercentage", data.feePercentage);
		setFocus("title");
	};

	return (
		<Fragment>
			<div ref={inputFormRef} />

			<PageTitle
				activeMenu="Child Policy"
				motherMenu="Tour Configuration"
				pageContent="Child Policy"
			/>

			<div className="row">
				<div className="col-lg-12">
					<div className="card">
						<div className="card-header">
							<h4 className="card-title">
								{childPolicyId ? "Update" : "Add"} Child Policy
							</h4>
						</div>
						<div className="card-body">
							<div className="form-validation">
								<form
									className="form-valide"
									action="#"
									method="post"
									onSubmit={handleSubmit(onSubmit)}
								>
									<div className="row">
										<div className="col-xl-8">
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="val-title"
												>
													Policy Title
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-6">
													<input
														type="text"
														className="form-control"
														id="val-title"
														name="val-title"
														placeholder="Enter Child Policy Title"
														{...register("title")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.title?.message}
														</p>
													)}
												</div>
											</div>
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="val-description"
												>
													Policy Description
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-6">
													<textarea
														type="text"
														className="form-txtarea form-control"
														id="val-description"
														name="val-description"
														rows="4"
														placeholder="Enter Child Policy Description"
														{...register("description")}
													></textarea>
													{errors && (
														<p className="text-danger m-0">
															{errors.description?.message}
														</p>
													)}
												</div>
											</div>
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="val-typeId"
												>
													Policy Type
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-6">
													<select
														className="form-select"
														id="val-typeId"
														name="val-typeId"
														defaultValue={""}
														{...register("typeId")}
													>
														<option value={""} hidden>
															Please select Type
														</option>
														{typeDataTemp.map(item => (
															<option key={item.id} value={item.id}>
																{item.name}
															</option>
														))}
													</select>
													{errors && (
														<p className="text-danger m-0">
															{errors.typeId?.message}
														</p>
													)}
												</div>
											</div>
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="val-maxAge"
												>
													Max Age (Year)
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-6">
													<input
														type="number"
														step="1"
														className="form-control"
														id="val-maxAge"
														name="val-maxAge"
														placeholder="Enter Max Child Age"
														{...register("maxAge")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.maxAge?.message}
														</p>
													)}
												</div>
											</div>
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="val-feePercentage"
												>
													Fee Percentage
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-6">
													<input
														type="number"
														step="1"
														className="form-control"
														id="val-feePercentage"
														name="val-feePercentage"
														placeholder="Enter Fee Percentage"
														{...register("feePercentage")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.feePercentage?.message}
														</p>
													)}
												</div>
											</div>

											<div className="form-group mb-3 row gap-2">
												<div className="col-lg-8 ms-auto d-flex gap-1">
													{!childPolicyId ? (
														<button
															type="submit"
															className="btn btn-primary"
															disabled={cpLoading}
														>
															{cpLoading ? `Saving...` : "Save"}
														</button>
													) : (
														<button
															type="submit"
															className="btn btn-primary"
															disabled={cpUpdateLoading}
														>
															{cpUpdateLoading ? "Updating..." : "Update"}
														</button>
													)}
													{childPolicyId && (
														<button
															type="button"
															className="btn btn-info"
															onClick={() => {
																singleUpdate({});
															}}
														>
															Reset
														</button>
													)}
													<button
														type="button"
														onClick={() => {
															reset();
															setChildPolicyId("");
														}}
														className="btn btn-danger"
													>
														{childPolicyId ? "Cancel" : "Reset"}
													</button>
												</div>
											</div>
										</div>
									</div>
								</form>
							</div>
						</div>
					</div>
				</div>
				<div className="col-lg-12">
					<div className="card">
						<div className="card-header d-flex justify-content-between gap-2">
							<h4 className="card-title">Child Policy List</h4>
							<TableSearchBar />
						</div>
						<div className="card-body">
							<ChildPolicyTable
								allChildPolicy={allChildPolicyTemp}
								allChildPolicyLoading={false}
								page={1}
								setPage={setPage}
								size={10}
								setSize={setSize}
								cpUpdateHandler={cpUpdateHandler}
								refetch={refetch}
								reset={reset}
								setChildPolicyId={setChildPolicyId}
							/>
						</div>
					</div>
				</div>
			</div>
		</Fragment>
	);
}

export default ChildPolicy;