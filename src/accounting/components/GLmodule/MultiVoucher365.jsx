import React, { useEffect, useMemo, useRef, useState } from 'react';
import AccPageTitle from '../common/AccPageTitle';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { multiVoucherValidation } from './Helpers365/multiVoucherValidation';
import usePost from '../../hooks/use-post.hook';
import { API } from '../../api/endpoints';
import amountFormatter, {
  checkForConfirmation,
  toPositiveIntOrNull
} from '../../utils/other-text';
import CommonInputFields from '../common/CommonInputFields';
import { Button, Col, Row } from 'react-bootstrap';
import { MdAddCircle } from 'react-icons/md';
import CommonTooltip from '../common/CommonTooltip';
import { toast } from 'react-toastify';

import {
  mapTransactionsForApi,
  multiFormInitialValue,
  newVoucher
} from './Helpers365/initialConfiguration';

import errorMessageHandler from '../../hooks/errorMessageHandler';
import formatDate from '../../utils/formatDate';
import VoucherAccordionItem from './Helpers365/VoucherAccordionItem';
import Swal from 'sweetalert2';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import useLoadingToast from '../../utils/useLoadingToast';
import useLoadingSwal from '../../utils/useLoadingSwal';
import copyToClipboard from '../../utilities/AccCopyToClipBoard';
import { getActiveBranch } from '../../../utilities/localStorage';

import useGET from '../../hooks/use-get.hook';
import useDimensionOptions from '../DynamicDimensions/useDimensionOptions';

import './Helpers365/__common_styles_365.css';

const MultiVoucher365 = () => {
  const activeBranch = getActiveBranch();

  const [activeOverlay, setActiveOverlay] = useState(null);

  const {
    data: { data: availableDimensions = [] } = {},
    isLoading: dimensionLoading
  } = useGET(API.CompanyDimensions_DD);

  const orderedDimensions = useMemo(() => {
    const map = {};

    availableDimensions.forEach((item) => {
      map[item.id] = {
        ...item,
        children: []
      };
    });

    let root = null;

    availableDimensions.forEach((item) => {
      if (!item.parentId) {
        root = map[item.id];
      } else {
        map[item.parentId]?.children?.push(map[item.id]);
      }
    });

    const result = [];

    const traverse = (node, level = 1) => {
      result.push({
        ...node,
        level
      });

      node?.children?.forEach((child) => traverse(child, level + 1));
    };

    traverse(root);

    return result;
  }, [availableDimensions]);

  const dimensionFields = useMemo(() => {
    return orderedDimensions.map((dimension, index) => {
      return {
        label: dimension?.name,
        name: `dimension_${dimension?.id}`,
        id: dimension?.id,
        parentId: dimension?.parentId,
        isDynamic: true,
        type: 'searchableDropdown',
        required: false,
        displayFieldNameKey: `dimension_${dimension?.id}_name`,
        displayOrder: 100 + index
      };
    });
  }, [orderedDimensions]);

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    setError,
    formState: { errors }
    // resetField,
    // trigger
  } = useForm({
    // resolver: yupResolver(multiVoucherValidation),
    defaultValues: multiFormInitialValue
  });

  const {
    fields: voucherForms,
    append: appendVoucher,
    remove: removeVoucher
  } = useFieldArray({
    control,
    name: 'moduleWiseTransactions'
  });

  //on key up error checking
  // useEffect(() => {
  //   if (!errors?.moduleWiseTransactions) return;

  //   const erroredIndexes = Object.keys(errors?.moduleWiseTransactions)
  //     .filter((k) => errors?.moduleWiseTransactions[k])
  //     .map((k) => k?.toString());

  //   setOpenKeys((prev) => Array.from(new Set([...prev, ...erroredIndexes])));
  // }, [errors.moduleWiseTransactions]);

  const { mutate: attachmentMutation, isLoading: attachmentLoading } = usePost(
    API.uploadMultiVoucherAttachments,
    (msg) => {
      notifySuccess(msg);
    },
    errorMessageHandler
    // true
  );

  const [allAttachments, setAllAttachments] = useState([]);
  const { mutate: journalSubmitMutation, isLoading: journalSubmitLoading } =
    usePost(
      API.PostMultipleVouchers,
      async (msg, res) => {
        const batchNo = res[0]?.batchCode ?? '- N/A -';
        setTimeout(() => {
          Swal.fire({
            title: msg,
            html: `<p>Batch No: ${batchNo} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            allowOutsideClick: attachmentLoading ? false : true,
            didOpen: () => {
              document
                .getElementById('swal-copy-btn')
                ?.addEventListener('click', () => {
                  copyToClipboard(String(batchNo));
                });
            }
          });
        }, 100);

        if (!res || !res.length) return;
        if (!(allAttachments?.length > 0)) {
          cleanEverything();
          return;
        }

        const pairs = res.flatMap((voucherResponse) =>
          allAttachments
            ?.filter((f) => f.voucherId === voucherResponse.voucherId)
            ?.map((fileObj) => ({
              file: fileObj.file,
              transactionNo: String(voucherResponse.documentNumber)
            }))
        );

        if (!(pairs?.length > 0)) {
          toast.error('Attachment upload failed!');
          setAllAttachments([]);
          return;
        }

        const formData = new FormData();

        pairs?.forEach(({ file, transactionNo }, index) => {
          formData.append(`dto[${index}].file`, file);
          formData.append(`dto[${index}].transactionNo`, transactionNo);
        });

        setAllAttachments([]);
        cleanEverything();

        attachmentMutation(formData);
      },
      errorMessageHandler
    );

  useLoadingSwal(journalSubmitLoading);
  useLoadingToast(attachmentLoading, 'Uploading Attachments...');

  const submitJournal = async (data) => {
    console.log('Raw Data ---->');
    console.log(data);

    // const confirmation = await checkForConfirmation({
    //   msg: 'Do you really want to submit all entries?',
    //   isWarning: false
    // });

    // if (confirmation) {
    //   const formattedPayload = {
    //     ...data,
    //     batchDate: formatDate(data?.batchDate),

    //     moduleWiseTransactions: data?.moduleWiseTransactions?.map(
    //       (item = {}, voucherIndex) => ({
    //         transDate: formatDate(item?.transDate),
    //         isIgnore: item?.isIgnore ?? false,

    //         genParticular: item?.genParticular || '',
    //         purchaseOrderNumber: item?.purchaseOrderNumber || '',
    //         voucherCategoryId: item?.voucherCategoryId || null,
    //         requisitionNo: null,
    //         voucherCode: item?.voucherCode || '', //auto-generated
    //         referenceCode: item?.referenceCode || '',
    //         paymentMode: item?.paymentMode || '',
    //         voucherId: voucherIndex + 1, // used to track attachment-voucher relation from frontend
    //         attachment: item?.attachment,

    //         usdToBDTRate: parseFloat(item?.usdToBDTRate),
    //         usdToTargetRate: parseFloat(item?.usdToTargetRate),
    //         rateType: toPositiveIntOrNull(item?.rateType),
    //         isRateModified: !!item?.isRateModified,

    //         // profitCenterId: item?.profitCenterId || null,
    //         // financialCenterId: item?.financialCenterId || null,
    //         // businessCenterId: item?.businessCenterId || null,
    //         // departmentSetupId: item?.departmentSetupId || null,

    //         // currencyInformationId: 1,
    //         // periodId: null,
    //         // bookingCode: null,
    //         // paymentGatewayTrackingId: null,
    //         // isAutoPosted: false,

    //         moduleWiseTransactionDetails: mapTransactionsForApi(
    //           item?.moduleWiseTransactionDetails
    //         )
    //       })
    //     )
    //   };

    //   const singleLevelFiles = formattedPayload.moduleWiseTransactions?.flatMap(
    //     ({ voucherId, attachment = [] }) =>
    //       (attachment || [])?.map((file) => ({ voucherId, file: file?.file }))
    //   );

    //   setAllAttachments(singleLevelFiles?.length > 0 ? singleLevelFiles : []);

    //   const payloadWithoutAttachments = {
    //     ...formattedPayload,
    //     moduleWiseTransactions: formattedPayload.moduleWiseTransactions.map(
    //       ({ attachment, ...rest }) => rest
    //     )
    //   };

    //   // console.log(payloadWithoutAttachments);

    //   journalSubmitMutation(payloadWithoutAttachments);
    // }
  };

  const deleteVoucher = async (id = null) => {
    if (id >= 0) {
      const confirmation = await checkForConfirmation({
        msg: 'Do you really want to remove this Voucher?',
        isWarning: true
      });

      if (confirmation) removeVoucher(id);
    }
  };

  const cleanEverything = () => {
    setVoucherBadges([]);
    setActiveOverlay(null);
    reset();
  };

  const handleFormReset = async () => {
    if (voucherForms?.length > 0) {
      const confirmation = await checkForConfirmation({
        msg: `Do you really want to clear all ${voucherForms.length} entries?`,
        isWarning: true
      });

      if (confirmation) {
        cleanEverything();
        setAllAttachments([]);
      }
    } else {
      setAllAttachments([]);
      cleanEverything();
    }
  };

  //   position: 'fixed',
  //   bottom: '4rem',
  //   right: '2rem',
  //   zIndex: 9999,
  //   backgroundColor: '#fff',
  //   padding: '0.625rem 2rem',
  //   borderRadius: '0.625rem',
  //   boxShadow: '0 0 10px rgba(0,0,0,0.1)',
  //   border: '1px solid var(--primary)'

  //#region for badge control
  const [voucherBadges, setVoucherBadges] = useState([]);

  useEffect(() => {
    setVoucherBadges((prev) => {
      const next = [...prev];
      while (next.length < voucherForms.length) next.push([]);
      return next.slice(0, voucherForms.length);
    });
  }, [voucherForms.length]);

  const addBadge = (voucherIndex, text, color) => {
    if (!text?.trim() || text?.length > 20) return;
    setVoucherBadges((prev) => {
      const copy = [...prev];
      if (copy[voucherIndex]?.length >= 5) return copy;
      copy[voucherIndex] = [...copy[voucherIndex], { text, color }];
      return copy;
    });
  };

  const removeBadge = (voucherIndex, badgeIndex) => {
    setVoucherBadges((prev) => {
      const copy = [...prev];
      copy[voucherIndex] = copy[voucherIndex]?.filter(
        (_, i) => i !== badgeIndex
      );
      return copy;
    });
  };
  //#endregion

  //#region Automatically open newly added voucher(s)
  const [openKeys, setOpenKeys] = useState([]);

  useEffect(() => {
    if (voucherForms.length > 0) {
      const lastIndex = voucherForms.length - 1;
      setOpenKeys((prev) =>
        Array.from(new Set([...prev, lastIndex.toString()]))
      );
    }
  }, [voucherForms.length]);

  const toggleItem = (key) => {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleAll = () => {
    if (openKeys.length === voucherForms.length) {
      setOpenKeys([]);
    } else {
      const allKeys = voucherForms.map((_, i) => i.toString());
      setOpenKeys(allKeys);
    }
  };

  //#endregion

  const onError = (formErrors) => {
    const erroredIndexes = Object?.keys(
      formErrors?.moduleWiseTransactions || {}
    )?.map((i) => i?.toString());
    setOpenKeys((prev) => Array?.from(new Set([...prev, ...erroredIndexes])));
  };

  const moduleWiseTransactions = useWatch({
    control,
    name: 'moduleWiseTransactions'
  });

  // useEffect(() => {
  //   if (!moduleWiseTransactions) return;

  //   const total = moduleWiseTransactions?.reduce((acc, txnGroup) => {
  //     const details = txnGroup?.moduleWiseTransactionDetails || [];

  //     // --- per voucher tot ---
  //     const { drSum, crSum } = details.reduce(
  //       (totals, item) => {
  //         const dr = parseFloat(item?.drAmount);
  //         const cr = parseFloat(item?.crAmount);

  //         totals.drSum += isNaN(dr) ? 0 : Math.abs(dr);
  //         totals.crSum += isNaN(cr) ? 0 : Math.abs(cr);

  //         return totals;
  //       },
  //       { drSum: 0, crSum: 0 }
  //     );

  //     // --- only include if DR == CR and greater than zero ---
  //     if (drSum > 0 && drSum === crSum) {
  //       acc += drSum;
  //     }

  //     return acc;
  //   }, 0);

  //   setValue('batchGrandTotal', amountFormatter(total.toFixed(2)));
  // }, [moduleWiseTransactions, setValue]);

  useEffect(() => {
    if (!moduleWiseTransactions) return;

    let isUnbalanced = false;
    let total = 0;
    let voucherNumber = null;

    moduleWiseTransactions.forEach((txnGroup, index) => {
      const details = txnGroup?.moduleWiseTransactionDetails || [];

      const { drSum, crSum } = details.reduce(
        (sum, i) => ({
          drSum: sum.drSum + Math.abs(parseFloat(i?.drAmount) || 0),
          crSum: sum.crSum + Math.abs(parseFloat(i?.crAmount) || 0)
        }),
        { drSum: 0, crSum: 0 }
      );

      if (drSum > 0 && drSum === crSum) {
        total += drSum;
      } else {
        isUnbalanced = true;
        voucherNumber = index + 1;
      }
    });

    setValue('batchGrandTotal', total?.toFixed(2));

    const currentError = !!errors?.batchGrandTotal;
    if (isUnbalanced && !currentError) {
      setError('batchGrandTotal', {
        type: 'manual',
        message: `Voucher # ${voucherNumber} : DR ≠ CR`
      });
    } else if (!isUnbalanced && currentError) {
      clearErrors('batchGrandTotal');
    }
  }, [moduleWiseTransactions, setValue, setError, clearErrors]);

  return (
    <>
      <AccPageTitle activeMenu={'Batch Voucher'} motherMenu={'Voucher'} />

      <div className="multi-voucher-container">
        <form onSubmit={handleSubmit(submitJournal, onError)}>
          <div className="tiles-card pt-3 px-3">
            <Row>
              {batchFields?.map((field, index) => (
                <Col
                  key={field?.label}
                  xs={12}
                  sm={12}
                  md={6}
                  lg={6}
                  xl={3}
                  className={
                    field?.name === 'batchReference' ? 'col-reference' : ''
                  }
                  // title={field?.label}
                >
                  <CommonInputFields
                    errors={errors}
                    control={control}
                    type={field?.type}
                    name={field?.name}
                    label={field?.label}
                    placeholder={field?.placeholder}
                    disabled={field?.disabled}
                    {...(field?.name === 'batchGrandTotal' && {
                      style: { textAlign: 'right' }
                    })}
                    {...(field?.type === 'datePicker' && {
                      readOnly: field?.disabled
                    })}
                    required={field?.required}
                    floatingLabel={false}
                    noBottomMargin={true}
                  />
                </Col>
              ))}

              {voucherForms?.length > 1 && (
                <Col>
                  <div className="d-flex align-items-center justify-content-end">
                    <Button
                      size="sm"
                      variant={
                        openKeys.length === voucherForms.length
                          ? 'outline-danger'
                          : 'outline-success'
                      }
                      onClick={toggleAll}>
                      {openKeys.length === voucherForms.length
                        ? `Collapse ${voucherForms?.length}`
                        : `Expand ${voucherForms?.length}`}
                    </Button>
                  </div>
                </Col>
              )}
            </Row>
          </div>

          {voucherForms?.map((voucher, voucherIndex) => {
            return (
              <VoucherAccordionItem
                key={voucher.id || voucherIndex}
                voucherForms={voucherForms}
                voucherIndex={voucherIndex}
                openKeys={openKeys}
                toggleItem={toggleItem}
                badges={voucherBadges[voucherIndex] || []}
                addBadge={addBadge}
                removeBadge={removeBadge}
                deleteVoucher={deleteVoucher}
                control={control}
                errors={errors}
                watch={watch}
                getValues={getValues}
                setValue={setValue}
                clearErrors={clearErrors}
                activeOverlay={activeOverlay}
                setActiveOverlay={setActiveOverlay}
                dimensionFields={dimensionFields}
              />
            );
          })}

          <div className="tiles-card multi-voucher-buttons">
            <div
              className="d-flex align-items-center justify-content-end p-2 gap-3"
              style={{ width: '55%' }}>
              <Button
                type="button"
                variant="danger"
                onClick={handleFormReset}
                disabled={journalSubmitLoading || attachmentLoading}>
                {'Clear'}
              </Button>

              <Button
                type="submit"
                variant="success"
                disabled={journalSubmitLoading || attachmentLoading}>
                {'Submit'}
              </Button>
            </div>

            <div
              className="d-flex align-items-center justify-content-end pe-3"
              style={{ width: '45%' }}>
              <CommonTooltip text={'Voucher'} placement={'top'}>
                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  onClick={() => {
                    if (voucherForms.length >= 50) return;
                    appendVoucher(...newVoucher);
                  }}
                  disabled={journalSubmitLoading || attachmentLoading}>
                  <MdAddCircle
                    size={36}
                    style={{
                      color: 'green'
                    }}
                  />
                </Button>
              </CommonTooltip>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

const batchFields = [
  {
    type: 'datePicker',
    name: 'batchDate',
    label: 'Batch Date',
    required: false,
    disabled: true
  },
  {
    type: 'text',
    name: 'batchReference',
    label: 'Reference',
    placeholder: 'Enter reference',
    disabled: false,
    required: false
  },
  {
    type: 'text',
    name: 'batchGrandTotal',
    label: 'Grand Total',
    placeholder: 'Auto-filled',
    disabled: true,
    required: false
  }
];
export default MultiVoucher365;
