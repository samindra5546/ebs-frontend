export const policyMethods = [
  {
    policyType: "Full Refund",
    percentage: 100,
    priorDays: 15,
    adjustmentDays: 20,
  },
  {
    policyType: "Partial Refund",
    percentage: 50,
    priorDays: 10,
    adjustmentDays: 15,
  },
  {
    policyType: "No Refund",
    percentage: 0,
    priorDays: 0,
    adjustmentDays: 0,
  },
];

export const refundPolicies = [
  {
    id: 1,
    name: "demo policy 1",
    policyMethods: [policyMethods[0], policyMethods[2]],
  },
  {
    id: 2,
    name: "demo policy 2",
    policyMethods: [policyMethods[1]],
  },
];
