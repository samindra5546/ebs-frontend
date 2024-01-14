export const customerTypeMapping = Object.freeze({
  New: 'New',
  Lead: 'Lead',
  Declined: 'Lead',
  Closed: 'Lead',
  Booked: 'Lead'
});

export const actionableStatusMapping = Object.freeze({
  New: 'Pending',
  Lead: 'Reminder'
});

export const nonActionableStatusMapping = Object.freeze({
  Declined: 'Declined',
  Closed: 'Closed',
  Booked: 'Booked'
});

export const statusMapping = Object.freeze({
  ...actionableStatusMapping,
  ...nonActionableStatusMapping
});
