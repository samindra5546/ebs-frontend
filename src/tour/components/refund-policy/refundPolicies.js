const refundPolicyTypes = [
  {
    id: 1,
    policyType: "Full Refund",
    percentage: 100,
    priorDays: 15,
    adjustmentDays: 20,
  },
  {
    id: 2,
    policyType: "Partial Refund",
    percentage: 50,
    priorDays: 10,
    adjustmentDays: 15,
  },
  {
    id: 3,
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
    description: "Sample policy",
    policyTypes: [refundPolicyTypes[0], refundPolicyTypes[2]],
  },
  {
    id: 2,
    name: "demo policy 2",
    description: "Sample policy",
    policyTypes: [refundPolicyTypes[1]],
  },
];
