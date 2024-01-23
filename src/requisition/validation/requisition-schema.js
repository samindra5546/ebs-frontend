import * as yup from 'yup';

const RequisitionSchema = yup.object({
  priority: yup.string().required("Priority is required"),
  requisitionType: yup.string().required("Requisition Type is required"),
  department: yup.string().required("Departement is required"),
  subject: yup.string().required("Subject is required"),
  requiredDate: yup.date().required("Required Date is required"),
  approvedDate: yup.date().required("Approved Date is required"),
  approvedBy: yup.mixed().required("Approved By is required."),
  notifyTo: yup.mixed().required("Notify To is required.")
});

export default RequisitionSchema;
