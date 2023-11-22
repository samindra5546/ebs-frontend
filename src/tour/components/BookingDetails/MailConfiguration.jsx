import { useTourPost } from '../../tour-api/tourQueryClient';
import React, { useEffect } from 'react';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';

const schemaMail = yup.object().shape({
  toMailAddress: yup.string().required('To is required'),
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
    setValue('toMailAddress', data?.toEmail);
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
    const formData = new FormData();
    formData.append('toMailAddress', data.toMailAddress);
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
    if (data.file[0]) {
      formData.append('attachmentList', data.file[0]);
    }

    sendMailMutate(formData);
  };

  return (
    <div className="row">
      <div className="col-lg-8 offset-lg-2">
        <form className="form-valide" onSubmit={handleSubmit(handleEmailSend)}>
          <div className="row">
            <div className="col-md-12">
              <div className="row">
                <div className="col-md-2">
                  <label className="form-label">
                    To
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-10">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="To"
                    {...register('toMailAddress')}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.toMailAddress?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-12">
              <div className="row">
                <div className="col-md-2">
                  <label className="form-label">
                    Subject
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-10">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Subject"
                    {...register('subject')}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.subject?.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-12">
              <div className="row">
                <div className="col-md-2">
                  <label className="form-label">
                    Body
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-10">
                  <MyJoditEditor
                    //   value={formData?.exclusion ?? ''}
                    control={control}
                    name="mailBody"
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.mailBody?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-12">
              <div className="row">
                <div className="col-md-2">
                  <label className="form-label">
                    Attached File
                    <span className="text-danger">&nbsp;</span>
                  </label>
                </div>

                <div className="col-md-10">
                  <input
                    className="form-control"
                    type="file"
                    {...register('file')}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.file?.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <button className="btn btn-secondary float-end" type="submit">
              Send Mail
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MailConfiguration;
