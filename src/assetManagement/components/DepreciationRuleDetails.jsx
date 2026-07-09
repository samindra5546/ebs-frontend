import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BsArrowLeft } from 'react-icons/bs';

import AccPageTitle from '../../accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';

import { API } from '../api/endPoint';
import useGET from '../hooks/use-get.hook';
import assetManagementAxiosInstance from '../Utils/assetManagementAxiosInstance';

const EMPTY_ACCOUNTS = {
  depreciationExpense: '',
  accumulatedDepreciation: '',
  gainLoss: '',
  revaluationReserve: ''
};

// "Account Name (Account Code)" — empty when the name is null so the row
// can be hidden entirely.
const formatAccount = (name, code) => {
  if (!name) return '';
  return code ? `${name} (${code})` : name;
};

// A single label/value line inside a details card.
const PropRow = ({ label, value }) => (
  <div className="row py-2 border-bottom align-items-center">
    <div className="col-5 fs-5 text-muted">{label}</div>
    <div className="col-7 fs-5 fw-semibold text-break">
      {value === 0 || value ? value : '-'}
    </div>
  </div>
);

const DepreciationRuleDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const INFO = location.state?.data ?? {};

  const { MOTHER_MENU, DEPRECIATION_RULE_INFO, DEPRECIATION_RULE_VIEW } =
    BREADCRUMB_TEXT.depreciationRuleManagement;

  // The list row already carries fiscalYearName / postingTypeName, so only the
  // method dropdown is fetched — for its formula, which the list does not send.
  // Fetched silently: a details view must never raise a toast.
  const { data: methodRes } = useGET(
    API.DEPRECIATION_METHOD_DROPDOWN,
    null,
    true
  );

  const [accountInfo, setAccountInfo] = useState(EMPTY_ACCOUNTS);

  // Load the Asset-Group-derived account names (StrictMode-safe: the `ignore`
  // flag stops the second dev invocation from setting state, and errors are
  // swallowed so no duplicate toast can fire).
  useEffect(() => {
    let ignore = false;
    const loadAccounts = async () => {
      if (!INFO?.assetGroupId) return;
      try {
        const response = await assetManagementAxiosInstance.get(
          `${API.ASSET_GROUP_GET}/${INFO.assetGroupId}`
        );
        if (ignore) return;
        const detail = response?.data?.data ?? {};
        setAccountInfo({
          depreciationExpense: formatAccount(
            detail?.depreciationExpenseAccName,
            detail?.depreciationExpenseAccCode
          ),
          accumulatedDepreciation: formatAccount(
            detail?.accumulatedDepreciationAccName,
            detail?.accumulatedDepreciationAccCode
          ),
          gainLoss: formatAccount(
            detail?.gainLossAccName,
            detail?.gainLossAccCode
          ),
          revaluationReserve: formatAccount(
            detail?.revaluationReserveAccName,
            detail?.revaluationReserveAccCode
          )
        });
      } catch {
        if (!ignore) setAccountInfo(EMPTY_ACCOUNTS);
      }
    };
    loadAccounts();
    return () => {
      ignore = true;
    };
  }, [INFO?.assetGroupId]);

  const fiscalYearName = INFO?.fiscalYearName ?? '-';
  const postingTypeName = INFO?.postingTypeName ?? '-';

  const formula = useMemo(
    () =>
      (methodRes?.data ?? []).find(
        (item) => item.id === INFO?.depreciationMethodId
      )?.formula ?? '',
    [methodRes, INFO?.depreciationMethodId]
  );

  const statusBadge =
    INFO?.isActive === false ? (
      <span className="badge bg-danger">Inactive</span>
    ) : (
      <span className="badge bg-success">Active</span>
    );

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={DEPRECIATION_RULE_INFO}
        subMenus={[DEPRECIATION_RULE_VIEW]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Asset Depreciation Rule Details</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              <div className="row">
                {/* Rule Details */}
                <div className="col-lg-6 mb-3">
                  <div className="card h-100 border shadow-none">
                    <div className="card-header py-3">
                      <h5 className="card-title mb-0">Rule Details</h5>
                    </div>
                    <div className="card-body">
                      <PropRow label="Rule ID" value={INFO?.ruleCode} />
                      <PropRow label="Rule Name" value={INFO?.ruleName} />
                      <PropRow
                        label="Asset Group"
                        value={INFO?.assetGroupName}
                      />
                      <PropRow label="Fiscal Year" value={fiscalYearName} />
                      <PropRow label="Status" value={statusBadge} />
                    </div>
                  </div>
                </div>

                {/* Accounting Settings */}
                <div className="col-lg-6 mb-3">
                  <div className="card h-100 border shadow-none">
                    <div className="card-header py-3">
                      <h5 className="card-title mb-0">Accounting Settings</h5>
                    </div>
                    <div className="card-body">
                      {accountInfo.depreciationExpense && (
                        <PropRow
                          label="Depreciation Expense Account"
                          value={accountInfo.depreciationExpense}
                        />
                      )}
                      {accountInfo.accumulatedDepreciation && (
                        <PropRow
                          label="Accumulated Depreciation Account"
                          value={accountInfo.accumulatedDepreciation}
                        />
                      )}
                      {accountInfo.gainLoss && (
                        <PropRow
                          label="Gain/Loss Account"
                          value={accountInfo.gainLoss}
                        />
                      )}
                      {accountInfo.revaluationReserve && (
                        <PropRow
                          label="Revaluation Reserve Account"
                          value={accountInfo.revaluationReserve}
                        />
                      )}
                      <PropRow label="Posting Type" value={postingTypeName} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Depreciation Method */}
              <div className="row">
                <div className="col-lg-12">
                  <div className="card border shadow-none mb-0">
                    <div className="card-header py-3">
                      <h5 className="card-title mb-0">Depreciation Method</h5>
                    </div>
                    <div className="card-body">
                      <div className="row">
                        <div className="col-lg-6">
                          <PropRow
                            label="Method"
                            value={INFO?.depreciationMethodName}
                          />
                          <PropRow
                            label="Useful Life"
                            value={INFO?.usefulLife}
                          />
                          <PropRow
                            label="Residual Value"
                            value={INFO?.residualValue}
                          />
                        </div>
                        <div className="col-lg-6">
                          {formula && (
                            <div className="py-2 mt-2">
                              <strong className="d-block mb-1">
                                Calculation Formula
                              </strong>
                              <span className="fw-bold">{formula}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DepreciationRuleDetails;

