// --- third-party packages ---
import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import RequisitionReadOnly from '@requisition/components/requisition-view/RequisitionReadOnly';
import usePut from '@requisition/hooks/usePut';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '@requisition/utils/routePathName';
import RequisitionSchema from '@requisition/validation/requisition-schema';

// --- other modules ---
import { RequisitionComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import styles from './requisitionApproval.module.css';

// Every message under an RHF error node (arrays of row errors included).
const collectMessages = (node) => {
  if (!node || typeof node !== 'object') return [];
  if (typeof node.message === 'string') return [node.message];
  return Object.values(node).flatMap(collectMessages);
};

// main component
export default function RequisitionApprovalCreate({
  title,
  requisitionId,
  requisition: requisitionData,
  isLoading: isDataLoading,
  requisitionTypes,
  priorities,
  approvers,
  notifyTo
}) {
  /**
   * Currency follows the ACTIVE BRANCH, not a hardcoded BDT / id 1.
   *
   * `getActiveBranch()` rather than `useBranchContext()`: BranchProvider wraps
   * only the header/sidebar in NavigationPanels, not the routed page tree.
   * Same source the create/update form uses, so all three screens agree.
   *
   * NOTE the id is a GUID - the requisition service types
   * RequisitionDetailAddDto.currencyInformationId as `string uuid`, so the
   * literal `1` this replaced was an integer going into a uuid field.
   */
  const activeBranch = getActiveBranch();
  const branchCurrencyId = activeBranch?.currencyId ?? null;
  const branchCurrencyCode = activeBranch?.currencyCode ?? '';

  const { hasPermission: hasStatusUpdatePermission } = useAccessPermission(
    RequisitionComponentCode.UpdateStatus
  );

  const { userData } = useUserContext();
  const { id: userId } = userData ?? '';

  const [isEditing] = useState(requisitionId ? true : false);
  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState('');

  // status code
  const status_code = {
    pending: 1,
    approved: 2,
    rejected: 3,
    sendBack: 4,
    sendForApproval: 5
  };

  const navigate = useNavigate();

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo,
    approvedBy: approvers,
    requisitionDetails: requisitionData?.requisitionDetails
  };

  /**
   * The saved requisition is still the form's value and still goes through
   * RequisitionSchema, exactly as when it was shown in disabled inputs: a
   * record that fails it blocks a decision. Its fields are text now, so those
   * errors are listed above the buttons (`recordErrors`) instead of under
   * inputs. The approver's only own field is `approverRemarks`.
   */
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: isEditing
      ? _requisitionData
      : {
          requisitionDate: formatDate(new Date()),
          approverRemarks: '',
          remarks: '',
          subject: '',
          department: '',
          requisitionDetails: [
            {
              itemDescription: '',
              quantity: '',
              unit: '',
              unitPrice: '',
              amount: 0,
              currencyInformationId: branchCurrencyId
            }
          ],
          totalAmountCurrency: branchCurrencyCode
        },
    values: isEditing
      ? _requisitionData
      : {
          requisitionDetails: [
            {
              itemDescription: '',
              quantity: '',
              unit: '',
              unitPrice: '',
              amount: 0,
              currencyInformationId: branchCurrencyId
            }
          ],
          totalAmountCurrency: branchCurrencyCode
        }
  });

  const recordErrors = [
    ...new Set(
      Object.entries(errors)
        .filter(([name]) => name !== 'approverRemarks')
        .flatMap(([, node]) => collectMessages(node))
    )
  ];

  // submit form
  async function onSubmit(data) {
    // Not `approverRemarks?.length === 0`: until the textarea is typed in, the
    // value is undefined (the form's `values` reset drops the key), so that
    // check never matched and an empty Reject / Send Back went through with
    // the remark "Approved". Seen on the pre-redesign code too.
    const hasRemarks = Boolean(data?.approverRemarks?.trim());

    if (approvalStatus === 3 && !hasRemarks) {
      notifyError('Please write some remarks for Rejection');
      return;
    }

    if (approvalStatus === 4 && !hasRemarks) {
      notifyError('Please write some remarks for Send-Back');
      return;
    }
    setIsCreateLoading(true);

    const approverRemarksID = data?.requisitionApproverRemarks?.filter(
      (item) => item?.approverId === userId
    )[0]?.id;

    if (approverRemarksID) {
      try {
        const userInputData = {
          requisitionId: data?.id,
          status: approvalStatus,
          remarks: data?.approverRemarks || 'Approved',
          id: approverRemarksID
        };

        await submitApprovalStatus(userInputData);

        if (approvalStatus === 3) {
          notifySuccess('Requisition is Rejected');
        } else if (approvalStatus === 4) {
          notifySuccess('Requisition is successfully Sent Back');
        } else {
          notifySuccess('Requisition is successfully Approved');
        }

        handleReset();
        setIsCreateLoading(false);
        navigate(REQUISITION_DASHBOARD__ROUTE_PATH);
      } catch (error) {
        setIsCreateLoading(false);
        errorMessageHandler(error);
      }
    } else notifyError('You are not a valid approver!');
  }

  /**
   * PUT through the module's usePut instead of a bare requisitionAPI call.
   *
   * `mutateAsync`, not `mutate`: the caller awaits this and then branches its
   * success message on `approvalStatus` before resetting and navigating, so the
   * sequencing has to stay at the call site. `onError` is a deliberate no-op
   * for the same reason - the caller's own catch already reports and clears its
   * loading flag, and letting the hook report too would show two errors.
   */
  const { mutateAsync: submitApprovalStatus } = usePut({
    endpoint: API.APPROVE_STATUS_REQUISITION__URL,
    onError: () => {}
  });

  // reset form
  function handleReset() {
    reset({
      approvedBy: '',
      notifyTo: null,
      files: null,
      totalAmountCurrency: branchCurrencyCode,
      requisitionDetails: [
        {
          itemDescription: '',
          quantity: '',
          unit: '',
          unitPrice: '',
          amount: '',
          currencyInformationId: branchCurrencyId
        }
      ]
    });
  }

  function isAccessibleForStatus() {
    const { requisitionApproverRemarks } = requisitionData ?? {};

    const currentApprover = requisitionApproverRemarks?.find(
      (item) => item?.approverId === userId
    );

    if (currentApprover?.approverStatus === 1) {
      return false;
    }

    return true;
  }

  const cannotRespond = isAccessibleForStatus();

  return (
    <>
      <CommonCardHeader
        title={title}
        disabledAdd={true}
        disabledFilter={true}
        showCardBadge={Boolean(requisitionId)}
        badgeContent={requisitionData?.statusName ?? ''}
      />

      <div className="card-body">
        {!requisitionId ? (
          // The id-less route (reached from the menu) has nothing to show.
          <div className="odoo-nocontent">
            <p className="odoo-nocontent-cta">No requisition selected</p>
            <p className="odoo-nocontent-hint">
              Use Approve on a requisition in the dashboard to review it here.
            </p>
            <button
              type="button"
              className="btn btn-secondary odoo-btn mt-2"
              onClick={() => navigate(REQUISITION_DASHBOARD__ROUTE_PATH)}>
              Open Dashboard
            </button>
          </div>
        ) : isDataLoading ? (
          <Loading />
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            encType={'multipart/form-data'}>
            <RequisitionReadOnly
              requisitionData={requisitionData}
              requisitionTypes={requisitionTypes}
              priorities={priorities}
              approvers={approvers}
              notifyTo={notifyTo}
              currencyCode={
                requisitionData?.totalAmountCurrency || branchCurrencyCode
              }>
              {/* The approver's own input - the only editable part. */}
              <section className={styles.decision}>
                <label htmlFor="approverRemarks" className={styles.label}>
                  Approver Remarks
                </label>
                <textarea
                  id="approverRemarks"
                  className="form-control"
                  rows={3}
                  placeholder="Write Approver Remarks Here..."
                  {...register('approverRemarks')}
                />
                <p className={styles.hint}>Required to Reject or Send Back.</p>

                {recordErrors.length > 0 && (
                  <div className={styles.blocked} role="alert">
                    <p className="mb-1">
                      This requisition is incomplete, so no decision can be
                      submitted:
                    </p>
                    <ul className="mb-0">
                      {recordErrors.map((message) => (
                        <li key={message}>{message}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {hasStatusUpdatePermission && (
                  <div className={styles.actions}>
                    {cannotRespond && (
                      <span className={styles.hint}>
                        You have no pending decision on this requisition.
                      </span>
                    )}

                    <button
                      type="submit"
                      className="btn btn-danger"
                      disabled={isCreateLoading || cannotRespond}
                      onClick={() => setApprovalStatus(status_code?.rejected)}>
                      {'Reject'}
                    </button>

                    <button
                      type="submit"
                      className="btn btn-secondary"
                      disabled={isCreateLoading || cannotRespond}
                      onClick={() => setApprovalStatus(status_code?.sendBack)}>
                      {'Send Back'}
                    </button>

                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={isCreateLoading || cannotRespond}
                      onClick={() => setApprovalStatus(status_code?.approved)}>
                      {'Approve'}
                    </button>
                  </div>
                )}
              </section>
            </RequisitionReadOnly>
          </form>
        )}
      </div>
    </>
  );
}
