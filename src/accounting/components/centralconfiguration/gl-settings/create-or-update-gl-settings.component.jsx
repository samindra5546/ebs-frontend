// --- third-party packages ---
import { useContext, useEffect, useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields, {
  CustomCheckbox,
  Label
} from '@accounting/components/common/CommonInputFields';
import usePut from '@accounting/hooks/use-put.hook';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import { ThemeContext } from '@/context/ThemeContext';

// --- local ---
import glSettingsValidationSchema from '../validation/gl-settings-validation-schema';

const FIELD_COL = 'col-12 col-sm-6 col-lg-3';

const limitToSingleDigit = (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 1);
};

const DEFAULT_VALUES = {
  parentLength: '',
  glApprove: false,
  accountComboFormat: '',
  coaView: ''
};

export const CreateOrUpdateGlSettings = ({
  editItem,
  isEdit = false,
  refetch,
  viewMode = false,
  onDone
}) => {
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  const schema = useMemo(() => glSettingsValidationSchema(), []);

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES
  });

  useEffect(() => {
    if (!isEdit) return;

    reset({
      parentLength: editItem?.parentLength ?? '',
      glApprove: editItem?.glApprove ?? false,
      accountComboFormat: editItem?.accountComboFormat ?? '',
      coaView: editItem?.coaView ?? ''
    });
  }, [isEdit, editItem, reset]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    onDone?.();
  };

  const { mutate: updateGlSettings, isLoading: isSaving } = usePut(
    API.UpdateGlSetting,
    onSuccess
  );

  const handleCancel = () => {
    reset();
    onDone?.();
  };

  const onSubmit = (data) => {
    updateGlSettings({
      parentLength: Number(data?.parentLength),
      glApprove: !!data?.glApprove,
      accountComboFormat: Number(data?.accountComboFormat),
      coaView: Number(data?.coaView)
    });
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <fieldset
            disabled={viewMode}
            className="border-0 p-0 m-0"
            style={{ minInlineSize: 'auto' }}>
            <section>
              <SectionTitle>General Ledger Configuration</SectionTitle>
              <div className="row g-3">
                <div className={FIELD_COL}>
                  <CommonInputFields
                    label="Parent Length"
                    name="parentLength"
                    type="number"
                    placeholder="Enter parent Length"
                    required
                    onChangeCustom={limitToSingleDigit}
                    control={control}
                    errors={errors}
                    floatingLabel
                    noBottomMargin
                  />
                </div>

                <div className={FIELD_COL}>
                  <CommonInputFields
                    label="Account Combo Format"
                    name="accountComboFormat"
                    type="searchableDropdown"
                    placeholder="Select account combo format"
                    required
                    control={control}
                    errors={errors}
                    floatingLabel
                    asyncOptionsUrl={API.GetDropdownForAccountComboFormat}
                    labelKey="name"
                    valueKey="id"
                    isClearable
                    optionMaxWidth="300px"
                    readOnly={viewMode}
                    noBottomMargin
                  />
                </div>

                <div className={FIELD_COL}>
                  <CommonInputFields
                    label="COA View"
                    name="coaView"
                    type="searchableDropdown"
                    placeholder="Select COA view"
                    required
                    control={control}
                    errors={errors}
                    floatingLabel
                    asyncOptionsUrl={API.GetDropdownForCoaView}
                    labelKey="name"
                    valueKey="id"
                    isClearable
                    optionMaxWidth="300px"
                    readOnly={viewMode}
                    noBottomMargin
                  />
                </div>

                <div className={FIELD_COL}>
                  <Label label="GL Approval" />
                  <CustomCheckbox
                    name="glApprove"
                    control={control}
                    text="Enabled"
                    type="switch"
                  />
                </div>
              </div>
            </section>
          </fieldset>

          {!viewMode && (
            <div className="d-flex align-items-center justify-content-end gap-3 pt-3 mt-3 border-top">
              <Button
                variant={isDark ? 'outline-danger' : 'outline-secondary'}
                type="button"
                onClick={isEdit ? handleCancel : () => reset()}
                disabled={isSaving || (!isEdit && !isDirty)}>
                {isEdit ? FORM_TEXTS.CANCEL : FORM_TEXTS.CLEAR}
              </Button>

              <Button type="submit" variant="success" disabled={isSaving}>
                {isEdit ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreateOrUpdateGlSettings;
