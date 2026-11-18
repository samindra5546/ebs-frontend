// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import {
  defaultRowIsIgnore,
  journalDetailSingleRow
} from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import { checkCrDrAmount } from '../logic/checkCrDrAmount';
import { prepareData } from '../logic/prepareData';

/**
 * Accounting templates for single voucher entry.
 *
 * - Lists templates for the selected voucher type.
 * - Loads a template into the rows (splitting signed drCrAmount back to dr/cr,
 *   refetching S/C/B for recon rows).
 * - Saves a new / updates an existing template.
 */
export default function useVoucherTemplates({
  watch,
  getValues,
  setValue,
  trigger,
  replace,
  tempName,
  setTempName,
  setSaveTempModal,
  fetchAccountDetails
}) {
  const { data: templateDropOptions, refetch: refetchTemplateDD } = useGET(
    `${API.DropDownListAccountingTemplate}?voucherCategoryId=${watch('voucherCategoryId')}`,
    null,
    !!watch('voucherCategoryId'),
    true
  );

  const fetchTemplateData = async (id) => {
    if (!id) return;

    try {
      const response = await accountingAxiosInstance.get(
        `${API.GetAccountingTemplateById}Id=${id}`
      );
      const savedTemplateData = response?.data?.data;

      const rawDetails = savedTemplateData?.accountingTemplateDetails || [];

      // Transform template details with basic fields (SCB dropdown will be fetched separately)
      const transformDetails = rawDetails.map((item, index) => {
        const amount = parseFloat(item?.drCrAmount) || 0;
        const accountNo =
          item.reconGlName && item.reconGlNo ? item.reconGlNo : item?.accountNo;
        const accName =
          item.reconGlName && item.reconGlNo ? item.reconGlName : item?.accName;
        const chartofAccountId =
          item.reconGlName && item.reconGlNo
            ? item?.reconGlId
            : item?.chartofAccountId;
        const scbId =
          item?.supplierId ??
          item?.customerId ??
          item?.bankAccountId ??
          item?.employeeId ??
          item?.feederId ??
          null;

        return {
          ...item,
          type: item?.postingKeyType,
          serialNo: index + 1,
          accountNo,
          accName,
          chartofAccountId,
          scbId,
          scbDropdown: [],
          postingKeyId: item?.postingKeyId,
          reconGlId: item?.reconGlId,

          accParticular: item?.accParticular,
          currentAccTypeId: item?.currentAccTypeId,

          isDebit: item?.isDebit,
          drAmount: amount > 0 ? amount : '',
          crAmount: amount < 0 ? Math.abs(amount) : ''
        };
      });

      replace(
        transformDetails.map((item, index) => ({
          ...journalDetailSingleRow,
          isIgnore: defaultRowIsIgnore(getValues('voucherCategoryCode')),
          ...item,
          serialNo: index + 1
        }))
      );

      // Set top-level fields
      setValue('templateId', id, { shouldDirty: true });
      setValue('genParticular', savedTemplateData?.genParticular || '', {
        shouldDirty: true
      });

      // Fetch and populate SCB dropdowns for each row
      await fetchAccountDetails({
        moduleWiseTransactionDetails: getValues('transactionDetailsGlobals')
      });
    } catch (error) {
      console.error('Error fetching template data from API', error);
      throw new Error('Error fetching template data from API');
    }
  };

  const handleTemplateChange = async (data) => {
    await fetchTemplateData(data?.id);
    setTempName(data?.name);
  };

  const onTemplateAddSuccess = (message, respData) => {
    notifySuccess(message);
    setSaveTempModal(false);
    setValue('templateId', respData?.id, { shouldDirty: true });
    refetchTemplateDD();
  };

  const { mutate: saveTemplate, isLoading: templateLoading } = usePost(
    API.AddAccountingTemplate,
    onTemplateAddSuccess
  );

  const { mutate: updateTemplate, isLoading: templateUpdateInProgress } =
    usePut(API.UpdateAccountingTemplate, onTemplateAddSuccess);

  const handleTemplateValidation = async () => {
    const isValid = await trigger();
    if (!isValid) return;
    setSaveTempModal(true);
  };

  const handleTemplateAdd = () => {
    let toSubmit = prepareData(getValues());
    toSubmit = { ...toSubmit, templateName: tempName };

    const {
      templateName,
      genParticular,
      voucherCategoryId,
      accountingTemplateDetails
    } = toSubmit;

    const detailsArr = accountingTemplateDetails?.map(
      ({
        chartofAccountId,
        postingKeyId,
        reconGlId,
        customerId,
        supplierId,
        bankAccountId,
        employeeId,
        feederId,
        serialNo,
        accParticular,
        drAmount,
        crAmount
      }) => ({
        chartofAccountId: chartofAccountId || null,
        postingKeyId: postingKeyId || null,
        reconGlId: reconGlId || null,
        customerId: customerId || null,
        supplierId: supplierId || null,
        bankAccountId: bankAccountId || null,
        employeeId: employeeId || null,
        feederId: feederId || null,
        serialNo,
        accParticular,
        drCrAmount: checkCrDrAmount({ drAmount, crAmount })
      })
    );

    const formData = {
      templateName,
      genParticular,
      voucherCategoryId: voucherCategoryId || null,
      accountingTemplateDetails: detailsArr
    };
    saveTemplate(formData);
  };

  const handleTemplateUpdate = async () => {
    let toSubmit = prepareData(getValues());
    toSubmit = {
      ...toSubmit,
      id: toSubmit?.templateId,
      templateName: tempName
    };

    const {
      id,
      templateName,
      genParticular,
      voucherCategoryId,
      accountingTemplateDetails
    } = toSubmit;
    const detailsArr = accountingTemplateDetails?.map(
      ({
        chartofAccountId,
        postingKeyId,
        reconGlId,
        customerId,
        supplierId,
        bankAccountId,
        employeeId,
        feederId,
        serialNo,
        accParticular,

        drAmount,
        crAmount
      }) => ({
        chartofAccountId: chartofAccountId || null,
        postingKeyId: postingKeyId || null,
        reconGlId: reconGlId || null,
        customerId: customerId || null,
        supplierId: supplierId || null,
        bankAccountId: bankAccountId || null,
        employeeId: employeeId || null,
        feederId: feederId || null,
        serialNo,
        accParticular,
        drCrAmount: checkCrDrAmount({ drAmount, crAmount })
      })
    );

    const formData = {
      templateName,
      genParticular,
      id: id || null,
      voucherCategoryId: voucherCategoryId || null,
      accountingTemplateDetails: detailsArr
    };

    updateTemplate(formData);
  };

  return {
    templateDropOptions,
    fetchTemplateData,
    handleTemplateChange,
    handleTemplateValidation,
    handleTemplateAdd,
    handleTemplateUpdate,
    templateLoading,
    templateUpdateInProgress
  };
}
