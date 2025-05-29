import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';

export function getServiceArray(formControl) {
    return useFieldArray({
        name: 'services', // Changed from 'serviceType' to 'services' for clarity
        control: formControl
    });
}

export function getSupplierSettlemtSchema() {
    return yup.object().shape({
        supplierName: yup
            .string()
            .required('Supplier Name is required'),

        services: yup
            .array()
            .of(
                yup.object().shape({
                    serviceName: yup
                        .string()
                        .required('Service name is required'),
                    purchaseAmount: yup
                        .number()
                        .typeError('Service amount must be a number')
                        .positive('Service amount must be positive')
                        .required('Service amount is required')
                })
            )
            .min(1, 'At least one service is required'),

        invoiceType: yup
            .string()
            .required('Invoice type is required'),

        invoiceAmount: yup
            .number()
            .typeError('Purchase amount must be a number')
            .positive('Purchase amount must be positive')
            .required('Purchase amount is required'),

        purchaseDocument: yup
            .mixed()
            .required('Purchase document is required')
    });
}