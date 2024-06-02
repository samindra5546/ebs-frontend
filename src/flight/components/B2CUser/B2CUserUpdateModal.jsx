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
import useFlightCreate from '../../hooks/useFlightCreate';
import { notifyError } from '../SharedLayouts/Toaster';

export default function B2CUserUpdateModal({
  show,
  handleClose,
  genderType,
  nationalityOptions,
  userId,
  b2cUsersListRefetch
}) {
  const { handleSubmit, setValue, reset, control } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      passportExpiryDate: ''
    }
  });

  // form fields
  const formInputs = [
    {
      name: 'firstName',
      required: false
    },
    {
      name: 'lastName',
      required: false
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController,
      inputProps: {
        max: new Date(),
        dateOnly: true
      },
      required: true
    },
    {
      name: 'gender',
      controller: SelectInputController,
      inputProps: {
        options: genderType
      },
      required: false
    },
    {
      name: 'nationality',
      controller: ReactSelectInputController,
      inputProps: {
        options: nationalityOptions
      },
      required: false
    },
    {
      name: 'passport',
      label: 'Passport Number',
      required: false
    },
    {
      name: 'passportExpiryDate',
      controller: DatePickerController,
      inputProps: {
        min: new Date(),
        dateOnly: true
      },
      required: false
    },
    {
      name: 'passportImageUrl',
      controller: ImageInputController,
      required: false,
      hideField: true
    },
    {
      name: 'passportImageFileName',
      controller: ImageInputController,
      required: false,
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
      onError: (error) => {
        notifyError(
          `Can't Fetch User Information: ${error?.response?.data?.message}`
        );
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

    data['dateOfBirth'] = data?.dateOfBirth || '';
    data['passportExpiryDate'] = data?.passportExpiryDate || '';
    data['firstName'] = data?.firstName || '';
    data['lastName'] = data?.lastName || '';
    data['gender'] = data?.gender || '';
    data['nationality'] = data?.nationality || '';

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
