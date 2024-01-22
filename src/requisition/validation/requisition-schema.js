import * as yup from 'yup';

const RequisitionSchema = yup.object({
  priority: yup.string().required("Priority is required"),
  department: yup.string().required("Departement is required"),
  requiredDate: yup.date().required("Required Date is required"),
  approvedDate: yup.date().required("Approved Date is required")
});

export default RequisitionSchema;
