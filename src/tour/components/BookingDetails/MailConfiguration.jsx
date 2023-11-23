import { useTourPost } from '../../tour-api/tourQueryClient';
import React, { useEffect } from 'react';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller } from 'react-hook-form';
import AppMarkDownEditor from '$flight/components/Common/FormComponents/AppMarkDownEditor';
import CreatableSelect from 'react-select/creatable';

const schemaMail = yup.object().shape({
  toMailAddress: yup.array().min(1, 'Select at least one option'),
  ccMail: yup.array().notRequired(),
  subject: yup.string().required('Subject is required'),
  mailBody: yup.string().required('Body is required')
});

const MailConfiguration = ({ mailData, invoice }) => {
  console.log(
    '🚀 ~ file: MailConfiguration.jsx:15 ~ MailConfiguration ~ invoice:',
    invoice
  );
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
      data?.toEmail?.map((mail) => ({ value: mail, label: mail }))
    );
    setValue(
      'ccMail',
      data?.ccEmail?.map((mail) => ({ value: mail, label: mail }))
    );
    setValue('subject', data?.subject);
    setValue('mailBody', data?.body);
  };

  useEffect(() => {
    if (!mailData) return;
    formValueSet(mailData);
  }, [mailData]);

  const { mutate: sendMailMutate, isLoading: sendMailLoading } = useTourPost(
    `/email/sendmail`,
    {
      onSuccess: (response) => {}
    }
  );

  const handleEmailSend = async (data) => {
    console.log('data----------', data);
    const formData = new FormData();
    const toMail = data?.toMailAddress?.map((m) => m.value).join();
    const ccTo = data?.ccMail?.map((m) => m.value).join();

    formData.append('toMailAddress', toMail);
    formData.append('ccMail', ccTo);
    formData.append('subject', data.subject);
    formData.append('mailBody', data.mailBody);
    formData.append(
      'attachmentList',
      invoice,
      'invoice_' +
        new Date().getDate() +
        Number(new Date().getMonth() + 1) +
        new Date().getFullYear() +
        '.pdf'
    );

    if (data.file) {
      formData.append('attachmentList', data.file);
    }

    // sendMailMutate(formData);
  };

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(handleEmailSend)}>
        <div className="form-validation m-4">
          {/* input form section */}
          <div className="row">
            <div className="col-xl-12">
              {/* To  input */}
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

              {/* CC  input */}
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

              {/* email subject input */}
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

              {/* Body input */}
              <Controller
                control={control}
                name="mailBody"
                defaultValue="<p></p>"
                render={({
                  field: { value, onChange },
                  fieldState: { error }
                }) => {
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

              {/* email attachment input */}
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

              {/* action buttons */}
              <div className="form-group mb-3 row gap-2">
                <div className="col-lg-9 ms-auto d-flex gap-1">
                  <button className="btn btn-primary" type="submit">
                    {'Send E-mail'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                    }}
                    className="btn btn-danger">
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

export default MailConfiguration;
