import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateAmount } from '../../utilities/validationUtils';
import AdvertisementTable from '../components/AdminPanel/AdvertisementTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Advertisements = () => {
  const [advertisementId, setAdvertisementId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  console.log({ImageConfiguration})
  const AdvertisementWebImageWidth = ImageConfiguration?.AdvertisementWebImageWidth;
  const AdvertisementWebImageHeight = ImageConfiguration?.AdvertisementWebImageHeight;
  const AdvertisementMobileImageWidth = ImageConfiguration?.AdvertisementMobileImageWidth;
  const AdvertisementMobileImageHeight = ImageConfiguration?.AdvertisementMobileImageHeight;

  const {
    isLoading: allAdvertisementLoading,
    refetch,
    data: allAdvertisements
  } = useQuery([`/api/Advertisements/GetAll`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    }
  });

  const advertisement_base_schema = yup.object({
    name: yup
      .string()
      .trim()
      .required('Advertisement name is required')
      .max(200, 'Advertisement name should be less than 200 characters'),

    position: validateAmount({ maximumDigit: 8, allowDecimal: false })
          .min(0, "Priority can't be zero")
          .notRequired(),
    displayOrder: yup.string().notRequired(),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired()
  });

  //advertisement create schema
  const advertisement_create_schema = advertisement_base_schema
    .shape({
      webImage: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Web Image is required'),
      mobileImage: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Mobile Image is required')
    })
    .required();

  const advertisement_update_schema = advertisement_base_schema
    .shape({
      webImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Web Image is required');
        } else {
          return yup.string().notRequired();
        }
      }),
      mobileImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  //getting Single Data
  const { refetch: advertisementRefetch } = useQuery(
    [`/api/Advertisements/Get/${advertisementId}`],

    {
      enabled: !!advertisementId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setAdvertisementId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // advertisement create mutation
  const { mutate: advertisementAddMutate, isLoading: advertisementLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Advertisements/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // advertisement update mutation
  const {
    mutate: advertisementUpdateMutate,
    isLoading: advertisementUpdateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/Advertisements/Update',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setAdvertisementId('');
    }
  });

  // advertisement submit form
  const { handleSubmit, setValue, setFocus, reset, clearErrors, control } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        advertisementId
          ? advertisement_update_schema
          : advertisement_create_schema
      ),
      defaultValues: {}
    });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    if (advertisementId) {
      payload.id = advertisementId;
      advertisementUpdateMutate(payload);
    } else {
      advertisementAddMutate(payload);
    }
  };
  // advertisement update handler
  const setFormValue = (data) => {
    setAdvertisementId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('position', data.position);
    setValue('displayOrder', data.displayOrder);
    setValue('resourcePath', data.resourcePath);
    setValue('externalLink', data.externalLink);
    setValue('webImage', data.webImageUrl);
    setValue('mobileImage', data.mobileImageUrl);
    setValue('isActive', data.isActive);
    setFocus('name');

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };
  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'resourcePath',
      label: 'Blog Resource Path'
    },
    {
      name: 'position',
      inputProps:{
        type: 'number',
      }
    },
    {
      name: 'displayOrder'
    },
    {
      name: 'webImage',
      label: 'Web Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${AdvertisementWebImageWidth}px X Height: ${AdvertisementWebImageHeight}px)`,
        aspectRatio: 7 / 2
      }
    },
    {
      name: 'mobileImage',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${AdvertisementMobileImageWidth}px X Height: ${AdvertisementMobileImageHeight}px)`,
        aspectRatio: 7 / 2
      }
    },
    {
      name: 'externalLink'
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  const filteredFormInputs = formInputs.filter((input) => !input.hidden);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Advertisement"
        motherMenu="Features"
        pageContent="Advertisement"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {advertisementId ? 'Update' : 'Create'} Advertisement
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={filteredFormInputs}
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setAdvertisementId('');
                      }}
                      onUpdateReset={() => advertisementRefetch()}
                      isUpdating={advertisementId}
                      isLoading={
                        advertisementLoading || advertisementUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Advertisement List</h4>
              </div>
              <div className="card-body">
                <AdvertisementTable
                  data={allAdvertisements}
                  dataLoading={allAdvertisementLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  setId={setAdvertisementId}
                  id={advertisementId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Advertisements;

