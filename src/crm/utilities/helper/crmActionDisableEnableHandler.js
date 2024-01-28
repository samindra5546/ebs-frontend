const assignedBtnDisable = (status) => {
  if (status === 'InProgress') {
    return true;
  } else if (status === 'Unassigned') {
    return false;
  } else if (status === 'Resolved') {
    return true;
  } else if (status === 'Archived') {
    return true;
  } else if (status === 'OnHold') {
    return true;
  } else {
    return true;
  }
};
const onHoldBtnDisable = (status) => {
  if (status === 'InProgress') {
    return true;
  } else if (status === 'Unassigned') {
    return false;
  } else if (status === 'Resolved') {
    return true;
  } else if (status === 'Archived') {
    return true;
  } else if (status === 'OnHold') {
    return true;
  } else {
    return true;
  }
};
