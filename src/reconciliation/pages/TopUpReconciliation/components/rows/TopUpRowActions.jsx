// --- third-party packages ---
import { Button } from 'react-bootstrap';
import {
  MdCompareArrows,
  MdHourglassEmpty,
  MdPauseCircleOutline,
  MdUndo
} from 'react-icons/md';

// --- local ---
import { BUCKET } from '../../utils/topUpRun';

const ActionButton = ({ variant, icon: Icon, label, testId, ...props }) => (
  <Button
    type="button"
    size="sm"
    variant={variant}
    className="text-nowrap"
    data-testid={testId}
    {...props}>
    <Icon className="me-1" />
    {label}
  </Button>
);

const SECOND_ACTION = {
  [BUCKET.MISMATCHED]: {
    variant: 'outline-warning',
    icon: MdPauseCircleOutline,
    label: 'Hold',
    testId: 'topup-row-hold',
    handler: 'onHoldRow'
  },
  [BUCKET.BANK_FINDING]: {
    variant: 'outline-primary',
    icon: MdHourglassEmpty,
    label: 'Suspense',
    testId: 'topup-row-suspend',
    handler: 'onSuspend'
  },
  [BUCKET.TOPUP_FINDING]: {
    variant: 'outline-warning',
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
      <ActionButton
        variant="outline-secondary"
        icon={MdUndo}
        label="Undo"
        testId="topup-row-undo"
        disabled={undoing}
        onClick={() => onUndo(item.row)}
      />
    );

  const second = SECOND_ACTION[bucket];
  if (!second) return null;

  return (
    <div className="d-flex flex-column gap-1">
      <ActionButton
        variant="outline-success"
        icon={MdCompareArrows}
        label="Match"
        testId="topup-row-match"
        onClick={() => onMatch(item.row)}
      />
      <ActionButton
        variant={second.variant}
        icon={second.icon}
        label={second.label}
        testId={second.testId}
        onClick={() => handlers[second.handler](item.row)}
      />
    </div>
  );
};

export default TopUpRowActions;
