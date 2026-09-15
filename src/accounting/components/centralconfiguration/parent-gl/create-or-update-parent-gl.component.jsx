import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
// import { BiSearch } from 'react-icons/bi';

import { API } from '@accounting/api/endpoints';
import CommonInputFields, {
  CustomFieldLayout
} from '@accounting/components/common/CommonInputFields';
// import SearchModal from '@accounting/components/common/SearchModal';
import {
  FALLBACK_PARENT_GL_LENGTH,
  ParentGlValidationSchemaAdd,
  ParentGlValidationSchemaEdit
} from '@accounting/components/centralconfiguration/validation/parent-gl-validation-schema';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { allowOnlyIntegerNumber } from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

const CreateOrUpdateParentGL = ({ closeBtn, editItem, refetch, setEditFn }) => {
  const [showModal, setShowModal] = useState(false);

  // The GL code length is configuration, not a constant. Fetched in BOTH modes
  // now: edit validates the full code too, so its rule needs the same number.
  // React Query shares this with the GL Settings page's own query.
  const { data: { data: glSetting } = {} } = useGET(API.GetGlSetting);

  // Single source for the input cap AND the validation rules below, so the
  // message can never quote a different number than the field enforces.
  //
  // parentLength comes back as 0 until an admin configures it (and undefined
  // while the request is in flight); `> 1` rejects both, plus any value too
  // small to leave room for the prefix character. Falling back beats deriving
  // a 0/-1 cap that would lock the field outright.
  const configuredLength = Number(glSetting?.parentLength);
  const parentGlLength =
    Number.isFinite(configuredLength) && configuredLength > 1
      ? configuredLength
      : FALLBACK_PARENT_GL_LENGTH;

  // The parent code's first character is rendered as the InputGroup prefix, so
  // the user types the remaining digits.
  const accountNoMaxLength = parentGlLength - 1;

  // Memoised because useForm re-reads its resolver on every render - rebuilding
  // the schema inline would hand it a new object each time.
  const validationSchema = useMemo(
    () =>
      editItem
        ? ParentGlValidationSchemaEdit(parentGlLength)
        : ParentGlValidationSchemaAdd(parentGlLength),
    [editItem, parentGlLength]
  );

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
    setError
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      accParent: '',
      accParentName: '',
      accParentId: null,
      accountNo: '',
      accName: '',
      accTypeId: '',
      accTypeName: '',
      accLevel: '',
      currencyCode: '',
      accStatus: true,
      currencyInformationId: ''
    },
    values: editItem || null
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset({ accParent: '', accountNo: '' });
    refetch();
    closeBtn();
  };

  const { mutate, isLoading } = usePost(API.AddChartOfParentAccount, onSuccess);
  const updateParentGlEndPoint = API.UpdateChartOfParentAccount;

  const { mutate: parentGlUpdatedData, isLoading: isUpdating } = usePut(
    updateParentGlEndPoint,
    onSuccess
  );

  const isSubmitting = isLoading || isUpdating;

  const _handleSubmit = (data) => {
    if (isSubmitting) return;

    editItem?.id
      ? parentGlUpdatedData(data)
      : mutate({
          ...data,
          accountNo: data?.accParent?.split('')[0] + data?.accountNo
        });
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  function setCommonInputFieldValues(obj) {
    setValue('accParent', obj?.accountNo, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    setValue('accParentId', obj?.id, { shouldDirty: true });
    setValue('accLevel', obj?.accLevel ? parseInt(obj?.accLevel) + 1 : 1, {
      shouldDirty: true
    });
  }

  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });
  };

  const getSelectedValueParentGlName = (obj) => {
    if (!obj) return;

    setCommonInputFieldValues(obj);
    setValue('accTypeId', obj?.accTypeId, { shouldDirty: true });
    setValue('accTypeName', obj?.accTypeName, { shouldDirty: true });
    setValue('currencyCode', obj?.currencyCode, { shouldDirty: true });
    setValue('currencyInformationId', obj?.currencyInformationId, {
      shouldDirty: true
    });
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;

    setEditFn(null);

    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });

    setCommonInputFieldValues(obj);
    setValue('accName', '', { shouldDirty: true });
    setValue('accountNo', '', { shouldDirty: true });
  };

  const fnClear = () => {
    if (editItem?.id) {
      setValue('accountNo', editItem?.accountNo, { shouldDirty: true });
      setValue('accLevel', editItem?.accLevel, { shouldDirty: true });
      setValue('accName', editItem?.accName, { shouldDirty: true });
      setValue('accParent', editItem?.accParent, { shouldDirty: true });
      setValue('accParentId', editItem?.accParentId, { shouldDirty: true });
      setValue('accParentName', editItem?.accParentName, { shouldDirty: true });
      setValue('accTypeId', editItem?.accTypeId, { shouldDirty: true });
      setValue('accTypeName', editItem?.accTypeName, { shouldDirty: true });
      setValue('currencyCode', editItem?.currencyCode, { shouldDirty: true });
      setValue('accStatus', editItem?.accStatus, { shouldDirty: true });
    } else {
      reset();
    }
  };

  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  useEffect(() => {
    editItem?.id && setError('accountNo', null);
  }, [editItem?.id]);

  return (
    <div className="card-body">
      <form onSubmit={handleSubmit(_handleSubmit)}>
        <Row>
          {fields?.map((field) =>
            field?.name === 'accountNo' && !editItem ? (
              <Col xs={12} sm={6} key={field?.name}>
                <CustomFieldLayout
                  label={field?.label}
                  errors={errors}
                  type={field?.type}
                  name={field?.name}
                  required={field?.required}>
                  <Controller
                    name={field?.name}
                    control={control}
                    render={({ field: { value, onChange, ...rest } }) => (
                      <InputGroup className="mb-3">
                        <InputGroup.Text>
                          {watch('accParent')?.split('')[0]}
                        </InputGroup.Text>
                        <Form.Control
                          value={value}
                          maxLength={accountNoMaxLength}
                          onKeyPress={allowOnlyIntegerNumber}
                          onChange={(e) => {
                            if (e.target.value.length > accountNoMaxLength) {
                              e.preventDefault();
                              return;
                            }
                            onChange(e);
                            control.setError(field?.name, null);
                          }}
                        />
                      </InputGroup>
                    )}
                  />
                </CustomFieldLayout>
              </Col>
            ) : (
              <Col xs={12} sm={6} key={field?.name}>
                <div className="position-relative">
                  <CommonInputFields
                    label={field?.label}
                    errors={errors}
                    type={field?.type}
                    name={field?.name}
                    control={control}
                    {...(field?.type === 'autocomplete' && {
                      onUseMemo: false
                    })}
                    {...field}
                    {...(field?.name === 'accountNo'
                      ? {
                          getSelectedValue: getSelectedValueAutoCom
                        }
                      : field?.name === 'accParent' &&
                          editItem?.accTypeId &&
                          editItem?.currencyInformationId
                        ? {
                            asyncOptionsUrl:
                              API.ChartOfParentAccountGetByGLCodeAndTypeId +
                              `?isActive=true&typeId=${editItem?.accTypeId}&currencyInformationId=${editItem?.currencyInformationId}&glCode=`,
                            getSelectedValue: getSelectedValueParentGlName
                          }
                        : field?.name === 'accParent'
                          ? {
                              asyncOptionsUrl:
                                API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                `?isActive=true&glCode=`,
                              getSelectedValue: getSelectedValueParentGlName
                            }
                          : null)}
                  />
                  {/* {field?.name === 'accParent' && (
                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-success"
                        style={{ right: 0 }}>
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    )} */}
                </div>
              </Col>
            )
          )}
        </Row>

        <div className="d-flex align-items-center justify-content-center gap-3">
          <Button
            type="reset"
            variant="danger"
            onClick={fnClear}
            disabled={!isDirty || isSubmitting}>
            {CLEAR}
          </Button>

          <Button
            type="submit"
            variant="success"
            disabled={!isDirty || isSubmitting}>
            {editItem?.id ? UPDATE : SUBMIT}
          </Button>
        </div>
      </form>

      {/* <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={'p'}
          getItemFromParentGlTable={getItemFromParentGlTable}
          status={true}
        /> */}
    </div>
  );
};
export default CreateOrUpdateParentGL;

const fields = [
  {
    label: 'Parent GL code',
    name: 'accParent',
    type: 'autocomplete',
    inputDisable: true,
    dataLabel: 'accountNo',
    dataValue: 'accountNo',
    placeholder: 'Enter Parent GL code',
    required: true,
    showSearchSpinner: true
  },
  {
    label: 'GL Code',
    name: 'accountNo',
    type: 'autocomplete',
    placeholder: 'Enter GL code',
    asyncOptionsUrl:
      API.ChartOfParentAccountGetByGLCodeAndTypeId + '?isActive=true&glCode=',
    dataLabel: 'accountNo',
    dataValue: 'accountNo',
    required: true,
    disabled: true
  },
  {
    label: 'Parent GL Name',
    name: 'accParentName',
    type: 'text',
    placeholder: 'Parent GL Name',
    required: false,
    disabled: true
  },
  {
    label: 'GL Name',
    name: 'accName',
    type: 'text',
    placeholder: 'Enter GL name',
    required: true
  },
  {
    label: 'Account Type',
    name: 'accTypeId',
    type: 'dropdown',
    placeholder: 'Account Type',
    required: true,
    asyncOptionsUrl: API.GetDropdownForAccTypes,
    dataLabel: 'name',
    dataValue: 'id',
    disabled: true
  },
  {
    label: 'GL Level',
    name: 'accLevel',
    type: 'text',
    disabled: true,
    placeholder: 'GL level',
    required: false
  },
  {
    label: 'Currency',
    name: 'currencyCode',
    type: 'dropdown',
    asyncOptionsUrl: API.DropdownForCurrency,
    dataLabel: 'code',
    dataValue: 'code',
    placeholder: 'Currency',
    required: true,
    disabled: true
  },
  {
    label: 'Status',
    name: 'accStatus',
    placeholder: 'Check Status',
    type: 'status'
  }
];
