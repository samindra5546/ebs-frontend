import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FadeLoader } from 'react-spinners';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import ImageInputController from '../../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import useFlightCreate from '../../hooks/useFlightCreate';

export default function B2CUserUpdateModal({
  show,
  handleClose,
  genderType,
  nationalityOptions,
  userId,
  b2cUsersListRefetch
}) {
  // user schema
  // const userSchema = yup?.object({
  //   firstName: yup
  //     .string()
  //     .trim()
  //     .min(1, "First name can't be empty")
  //     .max(200, 'First name should be less than 200 characters'),
  //   lastName: yup
  //     .string()
  //     .trim()
  //     .min(1, "Last name can't be empty")
  //     .max(200, 'Last name should be less than 200 characters'),
  //   dateOfBirth: yup.string().required('Date of birth is required'),
  //   passportExpiryDate: yup.string().nullable()
  // });

  const { handleSubmit, setValue, reset, control } = useForm();

  // form fields
  const formInputs = [
    {
      name: 'firstName'
    },
    {
      name: 'lastName'
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController,
      inputProps: {
        max: new Date(),
        dateOnly: true
      }
    },
    {
      name: 'gender',
      controller: SelectInputController,
      inputProps: {
        options: genderType
      }
    },
    {
      name: 'nationality',
      controller: ReactSelectInputController,
      inputProps: {
        options: nationalityOptions
      }
    },
    {
      name: 'passport',
      label: 'Passport Number'
    },
    {
      name: 'passportExpiryDate',
      controller: DatePickerController,
      inputProps: {
        min: new Date(),
        dateOnly: true
      }
    },
    {
      name: 'passportImageUrl',
      controller: ImageInputController,
      hideField: true
    },
    {
      name: 'passportImageFileName',
      controller: ImageInputController,
      inputProps: {
        isClearable: false
      }
    }
  ];

  const filterFromInputs = formInputs?.filter((item) => !item?.hideField);

  const setFormValues = (data) => {
    reset();
    setValue('firstName', data.firstName);
    setValue('lastName', data.lastName);
    setValue('dateOfBirth', data.dateOfBirth);
    setValue('gender', data?.gender);
    setValue('nationality', data?.nationality);
    setValue('passport', data.passportNumber || '');
    setValue('passportExpiryDate', data.passportExpiryDate);
    setValue('passportImageUrl', data.passportImageUrl);
    setValue('passportImageFileName', data.passportImageUrl);
  };

  const { isLoading: userInfoLoading } = useQuery(
    [`/api/B2CUser/GetB2CUserInformationById?userId=${userId}`],

    {
      enabled: !!userId,
      cacheTime: 0,
      onError: () => {
        handleOnErrorValidationMessage;
      },
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  // mutation
  const { mutate: userInfoUpdateMutation, isLoading: userInfoUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/B2CUser/UpdateB2CUserInfo',
      onSuccess: () => {
        reset();
        b2cUsersListRefetch();
        handleClose();
      },
      isMultiPart: true
    });

  const onSubmit = (data) => {
    data['UserId'] = userId;

    data.passportImageUrl =
      typeof data.passportImageFileName === 'object'
        ? data?.passportImageUrl
        : null;

    userInfoUpdateMutation(
      typeof data.passportImageFileName === 'object'
        ? toFormData(data, { separator: 'bracket' })
        : data
    );
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>B2C User Update</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {userInfoLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <div className="form-validation">
            <form onSubmit={handleSubmit(onSubmit)}>
              <SimpleFormBuilder
                control={control}
                formInputs={filterFromInputs}
              />

              <SimpleFormActions
                onFormReset={() => {
                  reset();
                  handleClose();
                }}
                onUpdateReset={reset}
                isUpdating={true}
                isLoading={userInfoUpdateLoading}
              />
            </form>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
