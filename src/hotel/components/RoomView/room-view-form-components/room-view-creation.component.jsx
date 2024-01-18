import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  CustomAmountInput,
  CustomInput,
  CustomSelect
} from '../../../../tour/components/hook-form-components';
import { Button } from 'react-bootstrap';
import { useVisaQuery } from '../../../../visa/visa-api/visaQueryClient';
import { useHotelPost, useHotelPut } from '../../../api/hotelQueryClient';
import { schema } from './room-view-form-validation.';
import CustomSearchable from '../../../../tour/components/hook-form-components/CustomSearchable';
import { useDebounce } from '../../../../visa/hooks/useDebounce';

export const RoomViewCreation = ({ formData, setFormData, state }) => {
  const [inheritFromText, setInheritFromText] = useState('');
  const [inheritedFromId, setInheritedFromId] = useState(null);
  const { id } = state?.data || {};
  const debouncedSearchTerm = useDebounce(inheritFromText, 500);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(!!id);
  console.log(id, 'id');
  const {
    register,
    reset,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
    setValue
  } = useForm({
    mode: 'all',
    defaultValues: formData,
    resolver: yupResolver(schema)
  });

  const setFormFunction = (item) => {
    setValue('name', item.name);
    setValue('description', item.description);
    setValue('isActive', item.isActive);
  };

  //api calls
  //visa service name
  // const {
  //   data: inheritFromVisaNameList,
  //   isLoading: inheritFromVisaNameListLoading,
  //   refetch: inheritFromVisaNameRefetch
  // } = useVisaQuery(
  //   [`inherit-from-dropdown + ${debouncedSearchTerm}`],
  //   `countryWiseVisaService/countryWiseVisaService/dropDown`,
  //   {
  //     select: (data) =>
  //       data?.map((item) => ({
  //         label: item?.name,
  //         value: item?.id
  //       }))
  //   },
  //   debouncedSearchTerm
  //     ? {
  //         searchText: debouncedSearchTerm
  //       }
  //     : null
  // );

  //visa service on change of inherit From
  // const {
  //   data: visaServicedataOnInheritedFrom,
  //   isLoading: visaServiceOnInheritedFromLoading,
  //   refetch: visaServiceOnInheritedFromRefetch
  // } = useVisaQuery(
  //   [`inherit-from + ${inheritedFromId}`],
  //   `countryWiseVisaService/${inheritedFromId}`,
  //   {
  //     onSuccess: (data) => {
  //       setFormFunction(data);
  //     },
  //     enabled: !!inheritedFromId
  //   }
  // );
  //country name
  // const {
  //   data: countryList,
  //   isLoading: countryLoading,
  //   refetch: countryRefetch
  // } = useVisaQuery(
  //   [`country-name`],
  //   `countryWiseVisaService/visaCountry/dropDown`,
  //   {
  //     onSuccess: (data) => {}
  //   }
  // );
  //entry type
  // const {
  //   data: entryTypeList,
  //   isLoading: entryTypeLoading,
  //   refetch: entryTypeRefetch
  // } = useVisaQuery(
  //   [`entry-type`],
  //   `countryWiseVisaService/entryType/dropDown`,
  //   {
  //     onSuccess: (data) => {}
  //   }
  // );
  //visa type
  // const {
  //   data: visaTypeList,
  //   isLoading: visaTypeLoading,
  //   refetch: visaTypeRefetch
  // } = useVisaQuery([`visa-type`], `countryWiseVisaService/visaType/dropDown`, {
  //   onSuccess: (data) => {}
  // });
  //visa mode
  // const {
  //   data: visaModeList,
  //   isLoading: visaModeLoading,
  //   refetch: visaModeRefetch
  // } = useVisaQuery([`visa-mode`], `countryWiseVisaService/visaMode/dropDown`, {
  //   onSuccess: (data) => {}
  // });
  //sales channel
  // const {
  //   data: salesChannelList,
  //   isLoading: salesChannelLoading,
  //   refetch: salesChannelRefetch
  // } = useVisaQuery(
  //   [`sales-channel`],
  //   `countryWiseVisaService/salesChannel/dropDown`,
  //   {
  //     onSuccess: (data) => {}
  //   }
  // );

  const hotelPostMutation = useHotelPost(`/roomViews`, {
    onSuccess: (res) => {
      isModalOpen && setIsModalOpen(false);
      if (!res) return;
      setFormData(res);
      if (res.id) {
        setIsEditMode(true);
      }
    }
  });
  const hotelPutMutation = useHotelPut(`/roomViews/${id}`, {
    onSuccess: (res) => {
      isModalOpen && setIsModalOpen(false);
      if (!res) return;
      setFormData(res);
    }
  });

  const onSubmit = async (formValues) => {
    if (id) {
      await hotelPutMutation.mutate(formValues);
      setIsEditMode(true);
    } else {
      await hotelPostMutation.mutate(formValues);
    }
  };

  // const handleInheritFrom = (v, action, e) => {
  //   setInheritedFromId(v?.value);
  //   setValue('inheritFrom', v);
  // };

  useEffect(() => {
    setInheritedFromId(state?.inheritFromId);
    if (id) {
      setIsEditMode(true);
    }
  }, [state, id]);

  return (
    <div>
      <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="fw-bold">Room View Setup</h4>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="name"
                  control={control}
                  label="Room View Name"
                  placeholder="Write Room View Name"
                />
              </div>
            </div>
            <div className="col-lg-6 mb-sm-3">
              <CustomInput
                isMultiline
                name="description"
                control={control}
                label="Description"
                placeholder="Write Description"
              />
            </div>

            <div className="row mb-3">
              <div className="col-xl-6">
                <div className="text-nowrap d-flex gap-2 align-items-center">
                  <label
                    role="button"
                    className="col-lg-4 col-form-label user-select-none text-dark fw-bold"
                    htmlFor="isActive">
                    Status
                  </label>
                  <div className="col-lg-6 form-check form-switch">
                    <input
                      defaultChecked={
                        getValues('isActive') != undefined
                          ? getValues('isActive')
                          : true
                      }
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                      {...register('isActive')}
                    />
                    <label htmlFor="isActive" className="form-check-label mx-2">
                      {getValues('isActive') == true ? 'Active' : 'Inactive'}
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* <DevTool control={control} placement="bottom-left" /> */}
          </div>
        </div>

        <div className="d-flex justify-content-end gap-4">
          <Button
            variant="outline-secondary"
            type="reset"
            className="px-5"
            onClick={() => {
              reset();
              setIsEditMode(false);
            }}>
            Reset
          </Button>
          <Button variant="secondary" type="submit" className="px-5">
            {isEditMode ? 'Update' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  );
};
