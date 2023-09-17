import { titles } from "./titles";
import { policyTypes } from "./policyTypes";

export  const refundPolicies = [
  {
    id: 1,
    title: titles[0].id,
    name: "demo policy 1",
    description: "Sample policy",
    policyType: policyTypes[1].id,
    percentage: 45,
    priorDays: 5,
    adjustmentDays: 7,
  },
  {
    id: 2,
    title: titles[1].id,
    name: "demo policy 2",
    description: "Sample policy",
    policyType: policyTypes[2].id,
    percentage: 45,
    priorDays: 5,
    adjustmentDays: 7,
  },
];