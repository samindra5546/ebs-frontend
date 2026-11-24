// --- third-party packages ---
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import {
  MdCompareArrows,
  MdHourglassEmpty,
  MdPauseCircleOutline,
  MdUndo
} from 'react-icons/md';

// --- local ---
import { BUCKET } from '../../utils/topUpRun';

const ICON_SIZE = 16;

const ActionButton = ({ bgColor, icon: Icon, label, testId, ...props }) => (
  <OverlayTrigger
    overlay={
      <Tooltip id={testId} className="custom-tooltip-style">
        {label}
      </Tooltip>
    }>
    <button
      type="button"
      aria-label={label}
      data-testid={testId}
      className={`btn shadow btn-xs sharp me-1 ${bgColor}`}
      {...props}>
      <Icon size={ICON_SIZE} />
    </button>
  </OverlayTrigger>
);

const SECOND_ACTION = {
  [BUCKET.MISMATCHED]: {
    bgColor: 'btn-warning',
    icon: MdPauseCircleOutline,
    label: 'Hold',
    testId: 'topup-row-hold',
    handler: 'onHoldRow'
  },
  [BUCKET.BANK_FINDING]: {
    bgColor: 'btn-warning',
    icon: MdHourglassEmpty,
    label: 'Suspense',
    testId: 'topup-row-suspend',
    handler: 'onSuspend'
  },
  [BUCKET.TOPUP_FINDING]: {
    bgColor: 'btn-warning',
    icon: MdPauseCircleOutline,
    label: 'Hold',
    testId: 'topup-row-hold',
    handler: 'onHold'
  }
};

const TopUpRowActions = ({
  item,
  bucket,
  undoing,
  onUndo,
  onMatch,
  ...handlers
}) => {
  if (item.isManual)
    return (
      <div className="d-flex justify-content-center">
        <ActionButton
          bgColor="btn-secondary"
          icon={MdUndo}
          label="Undo"
          testId="topup-row-undo"
          disabled={undoing}
          onClick={() => onUndo(item.row)}
        />
      </div>
    );

  const second = SECOND_ACTION[bucket];
  if (!second) return null;

  return (
    <div className="d-flex justify-content-center text-nowrap">
      <ActionButton
        bgColor="btn-success"
        icon={MdCompareArrows}
        label="Match"
        testId="topup-row-match"
        onClick={() => onMatch(item.row)}
      />
      <ActionButton
        bgColor={second.bgColor}
        icon={second.icon}
        label={second.label}
        testId={second.testId}
        onClick={() => handlers[second.handler](item.row)}
      />
    </div>
  );
};

export default TopUpRowActions;
