import React, { useEffect } from 'react';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';
import AppMarkDownEditor from '../../../flight/components/Common/FormComponents/AppMarkDownEditor';
import {useVisaPost} from "../../visa-api/visaQueryClient";

const schemaMail = yup.object().shape({
	toMailAddress: yup.array().min(1, 'At least one receiver email address is required'),
	ccMail: yup.array().notRequired(),
	subject: yup.string().required('Subject is required'),
	mailBody: yup.string().required('Body is required')
});

const TravellerStatusMailConfig = ({ mailData }) => {
	const {
		register,
		control,
		handleSubmit,
		reset,
		setValue,
		formState: { errors }
	} = useForm({
		defaultValues: {
			toMailAddress: mailData?.toEmail,
			subject: mailData?.subject,
			mailBody: mailData?.body
		},
		resolver: yupResolver(schemaMail)
	});

	const formValueSet = (data) => {
		setValue(
			'toMailAddress',
			data?.toMail?.map((mail) => ({ value: mail, label: mail }))
		);
		setValue(
			'ccMail',
			data?.ccMail?.map((mail) => ({ value: mail, label: mail }))
		);
		setValue('subject', data?.subject);
		setValue('mailBody', data?.body);
	};

	useEffect(() => {
		if (!mailData) return;
		formValueSet(mailData);
	}, [mailData]);

	const { mutate: sendMailMutate, isLoading: sendMailLoading } = useVisaPost(
		`/email/sendmail`,
		{
			onSuccess: (response) => {}
		}
	);

	const handleEmailSend = async (data) => {
		const formData = new FormData();
		const toMail = data?.toMailAddress?.map((m) => m.value).join();
		const ccTo = data?.ccMail?.map((m) => m.value).join();

		formData.append('toMailAddress', toMail);
		formData.append('ccMail', ccTo);
		formData.append('subject', data.subject);
		formData.append('mailBody', data.mailBody);

		if (data.file) {
			formData.append('attachmentList', data.file);
		}

		sendMailMutate(formData);
	};

	return (
		<>
			<form className="form-valide" onSubmit={handleSubmit(handleEmailSend)}>
				<div className="form-validation m-4">
					<div className="row">
						<div className="col-xl-12">
							<Controller
								control={control}
								name="toMailAddress"
								defaultValue={[]}
								render={({ field, fieldState: { error } }) => {
									return (
										<div className="form-group mb-3 row">
											<label
												className="col-lg-3 col-form-label"
												htmlFor="val-receiverId">
												To
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-6">
												<CreatableSelect
													isMulti
													inputId="val-countryId"
													classNamePrefix="select"
													placeholder="Select emails to send mail"
													noOptionsMessage={() => 'Type to create new'}
													{...field}
												/>

												{!!error && (
													<p className="text-danger m-0">{error?.message}</p>
												)}
											</div>
										</div>
									);
								}}
							/>

							<Controller
								control={control}
								name="ccMail"
								defaultValue={[]}
								render={({ field }) => {
									return (
										<div className="form-group mb-3 row">
											<label
												className="col-lg-3 col-form-label"
												htmlFor="val-receiverId">
												CC
											</label>
											<div className="col-lg-6">
												<CreatableSelect
													isMulti
													inputId="val-countryId"
													classNamePrefix="select"
													placeholder="Select emails to send mail"
													{...field}
												/>
											</div>
										</div>
									);
								}}
							/>

							<Controller
								control={control}
								name="subject"
								defaultValue=""
								render={({ field, fieldState: { error } }) => {
									return (
										<div className="form-group mb-3 row">
											<label
												className="col-lg-3 col-form-label"
												htmlFor="val-name">
												Subject
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-6">
												<input
													type="text"
													className="form-control"
													id="val-subject"
													placeholder="Enter email subject"
													maxLength={200}
													{...field}
												/>

												{!!error && (
													<p className="text-danger m-0">{error?.message}</p>
												)}
											</div>
										</div>
									);
								}}
							/>

							<Controller
								control={control}
								name="mailBody"
								defaultValue="<p></p>"
								render={(
									{field: { value, onChange },
									fieldState: { error }}
								) => {
									return (
										<div className="form-group mb-3 row">
											<label
												className="col-lg-3 col-form-label"
												htmlFor="val-body">
												Body
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-8">
												<AppMarkDownEditor value={value} onChange={onChange} />

												{!!error && (
													<p className="text-danger m-0">{error?.message}</p>
												)}
											</div>
										</div>
									);
								}}
							/>

							<Controller
								control={control}
								name="file"
								render={({ field: { onChange } }) => {
									return (
										<div className="form-group mb-3 row">
											<label
												className="col-lg-3 col-form-label"
												htmlFor="val-attachment">
												Attachment
											</label>
											<div className="col-lg-6">
												<input
													type="file"
													className="form-control"
													id="val-attachment"
													placeholder="Enter email attachment"
													onChange={(e) => onChange(e.target.files[0])}
												/>
											</div>
										</div>
									);
								}}
							/>

							<div className="form-group mt-4 mb-2 row gap-2">
								<div className="col-lg-9 ms-auto d-flex gap-1">
									<button
										type="submit"
										className="btn btn-lg py-4 me-3"
										style={{ backgroundColor: '#362465', color: '#fff' }}>
										Send Mail
									</button>
									<button
										type="button"
										onClick={() => reset()}
										className="btn btn-lg py-4"
										style={{ backgroundColor: '#fff', color: '#362465', border: '1px solid #362465' }}>
										Reset
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</form>
		</>
	);
};

export default TravellerStatusMailConfig;

