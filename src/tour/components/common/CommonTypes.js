export const customerTypeMapping = Object.freeze({
  New: 'New',
  Lead: 'Lead',
  Declined: 'Lead',
  Closed: 'Lead',
  Booked: 'Lead'
});

export const actionableStatusMapping = Object.freeze({
  New: 'Pending',
  Lead: 'Reminder',
  Pending: 'Pending',
  Confirmed: 'Confirmed' // booking list exclusive
});

export const nonActionableStatusMapping = Object.freeze({
  Declined: 'Declined',
  Closed: 'Closed',
  Booked: 'Booked',
  Cancelled: 'Cancelled'
});

export const statusMapping = Object.freeze({
  ...actionableStatusMapping,
  ...nonActionableStatusMapping
});
