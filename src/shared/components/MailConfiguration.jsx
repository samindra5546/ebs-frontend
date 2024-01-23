import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';
import * as yup from 'yup';
import AppMarkDownEditor from '../../../flight/components/Common/FormComponents/AppMarkDownEditor';

const mailSchema = yup.object().shape({
  toMailAddress: yup
    .array()
    .min(1, 'At least one receiver email address is required'),
  ccMail: yup.array().min(1, 'At least one CC email address is required'),
  subject: yup.string().required('Subject is required'),
  mailBody: yup.string().required('Body is required')
});

const MailConfiguration = ({
  mailData,
  showModal,
  invoice,
  onSubmit = () => {},
  onClose = () => {}
}) => {
  // const handleClose = () => setShowModal(false);

  const { control, handleSubmit, setValue } = useForm({
    defaultValues: {
      toMailAddress: [],
      ccMail: [],
      subject: '',
      mailBody: ''
    },
    resolver: yupResolver(mailSchema)
  });

  const setFormValues = (data) => {
    let mailBody;
    if (data?.remarks?.length > 0 && data?.remarks?.length <= 300) {
      mailBody = data?.body?.replace('[Remarks]', data?.remarks);
    } else {
      mailBody = data?.body?.replace('[Remarks]', '');
    }
    setValue(
      'toMailAddress',
      data?.toEmail?.map((mail) => ({ value: mail, label: mail }))
    );
    setValue(
      'ccMail',
      data?.ccEmail?.map((mail) => ({ value: mail, label: mail }))
    );
    setValue('subject', data?.subject);
    setValue('mailBody', mailBody);
  };

  useEffect(() => {
    if (!mailData) return;
    setFormValues(mailData);
  }, [mailData]);

  const handleEmailSend = (data) => {
    const formData = new FormData();
    const toMail = data?.toMailAddress?.map((m) => m.value).join();
    const ccMail = data?.ccMail?.map((m) => m.value).join();

    formData.append('toMailAddress', toMail);
    formData.append('ccMail', ccMail);
    formData.append('subject', data.subject);
    formData.append('mailBody', data.mailBody);

    if (invoice) {
      formData.append(
        'attachmentList',
        invoice,
        'invoice_' +
          new Date().getDate() +
          Number(new Date().getMonth() + 1) +
          new Date().getFullYear() +
          '.pdf'
      );
    }

    if (data?.file && data?.file instanceof File) {
      formData.append('attachmentList', data.file);
    }

    // viSendMailMutate(formData);
    onSubmit(formData);
  };

  return (
    <div>
      <Modal
        show={showModal}
        onHide={onClose}
        backdrop="static"
        centered
        size="xl">
        <Modal.Header closeButton>
          <h3 className="my-2">Send Email</h3>
        </Modal.Header>
        <Modal.Body
          style={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
          <div>
            <form
              className="form-valide"
              onSubmit={handleSubmit(handleEmailSend)}>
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
                            <label className="col-lg-3 col-form-label">
                              To
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-6">
                              <CreatableSelect
                                isMulti
                                classNamePrefix="select"
                                placeholder="Select receiver email address"
                                noOptionsMessage={() =>
                                  'Type to add new email address'
                                }
                                {...field}
                              />
                              {!!error && (
                                <p className="text-danger m-0">
                                  {error?.message}
                                </p>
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
                      render={({ field, fieldState: { error } }) => {
                        return (
                          <div className="form-group mb-3 row">
                            <label className="col-lg-3 col-form-label">
                              CC
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-6">
                              <CreatableSelect
                                isMulti
                                classNamePrefix="select"
                                placeholder="Select CC email address"
                                noOptionsMessage={() =>
                                  'Type to add new email address'
                                }
                                {...field}
                              />
                              {!!error && (
                                <p className="text-danger m-0">
                                  {error?.message}
                                </p>
                              )}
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
                            <label className="col-lg-3 col-form-label">
                              Subject
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-6">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Enter email subject"
                                maxLength={200}
                                {...field}
                              />

                              {!!error && (
                                <p className="text-danger m-0">
                                  {error?.message}
                                </p>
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
                      render={({
                        field: { value, onChange },
                        fieldState: { error }
                      }) => {
                        return (
                          <div className="form-group mb-3 row">
                            <label className="col-lg-3 col-form-label">
                              Body
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-8">
                              <AppMarkDownEditor
                                value={value}
                                onChange={onChange}
                              />
                              {!!error && (
                                <p className="text-danger m-0">
                                  {error?.message}
                                </p>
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
                            <label className="col-lg-3 col-form-label">
                              Attachment
                            </label>
                            <div className="col-lg-6">
                              <input
                                type="file"
                                className="form-control"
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
                          onClick={() => setFormValues(mailData)}
                          className="btn btn-lg py-4"
                          style={{
                            backgroundColor: '#fff',
                            color: '#362465',
                            border: '1px solid #362465'
                          }}>
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MailConfiguration;

