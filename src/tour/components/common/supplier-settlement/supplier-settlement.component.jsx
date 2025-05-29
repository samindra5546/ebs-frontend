import { Fragment } from 'react';

import {
    useGetQuery
} from '../../../../shared/api/Mutations';
import { AppCardHeader } from "../../../../shared/components/card/CardHeader";
import CustomFileUploader from '../../../../shared/components/custom-uploader/custom-file-uploader/CustomFileUploader';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { AppSelectControlled } from "../app-select-controlled.component";
import { AppTourReadonlyInput } from "../app-tour-readonly-input.component";
import { AppInput } from '../AppInput';
import { getServiceArray, getSupplierSettlemtSchema } from './supplier-settlemnt-form-state';

//Constant Values.
const ModuleNames = [
    { id: 0, name: "Flight" },
    { id: 1, name: "Holiday" },
    { id: 2, name: "Visa" },
    { id: 3, name: "Hotel" } // Fixed duplicate id
]

export const SupplierSettlement = ({ bookingInfo, selectedPackage }) => {
    console.log({ bookingInfo, selectedPackage })

    const {
        control,
        register
    } = useHookForm({
        schema: getSupplierSettlemtSchema(),
        defaultValues: {
            services: [{}] // Initialize with one empty service
        }
    })

    //Supplier dropdown
    //TODO: data for Supplier List
    const { data: supplierInfo } = useGetQuery(
        ['package-modes'],
        `/tourPackages/packageModes`,
        {
            select: (data) =>
                data?.map((packageMode) => ({
                    id: packageMode.name,
                    name: packageMode?.displayName
                }))
        }
    );

    const {
        fields: services,
        append: appendService,
        remove: removeService
    } = getServiceArray(control);

    const handleServiceAdd = () => {
        appendService({
            serviceName: '',
            purchaseAmount: ''
        }, { shouldFocus: false });
    }

    const handleServiceRemove = (index) => {
        if (services.length > 1) { // Keep at least one service
            removeService(index);
        }
    }

    return (
        <Fragment>
            <div className="card">
                <AppCardHeader title="Supplier Settlement" />
                <div className="card-body pb-0">
                    <div className="form-validation">
                        {/* header section  */}
                        <div className="row">
                            <div className="col-xl-6">
                                <AppTourReadonlyInput
                                    data={bookingInfo?.businessId}
                                    label="Booking ID"
                                    isRequired
                                    dimmed
                                />
                            </div>
                            <div className="col-xl-6">
                                <AppTourReadonlyInput
                                    data={selectedPackage?.name}
                                    label="Package Name"
                                    isRequired
                                    dimmed
                                />
                            </div>
                            <div className="col-xl-6">
                                <AppSelectControlled
                                    items={supplierInfo}
                                    name="supplierName"
                                    label="Supplier Name"
                                    placeholder="Select Supplier"
                                    isRequired
                                    control={control}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/*Service Section - Dynamic Array */}
                {services.map((service, index) => {
                    const lastIndex = services?.length - 1
                    const onlyOneField = index === 0 && lastIndex == 0;
                    const isLastField = index === lastIndex;
                    return (
                        <div key={service.id} className="card-body py-0">
                            <div className="form-validation">
                                <div className="row position-relative">
                                    <div className="col-xl-6">
                                        <AppSelectControlled
                                            items={ModuleNames}
                                            name={`services.${index}.serviceName`}
                                            label={`Service${onlyOneField ? "" : ` ${index + 1}`}`}
                                            placeholder="Select Service"
                                            isRequired
                                            control={control}
                                        />
                                    </div>
                                    <div className="col-xl-6">
                                        <AppInput
                                            register={register}
                                            name={`services.${index}.purchaseAmount`}
                                            type='number'
                                            label={"Service Amount"}
                                            placeholder="Write Service Amount"
                                        />
                                    </div>
                                    <div className="position-absolute end-0 w-auto d-flex gap-2 justify-content-end align-items-center" style={{ top: "7px" }}>
                                        {isLastField ?
                                            <button
                                                type="button"
                                                className={`btn btn-primary shadow btn-xs sharp `}
                                                onClick={handleServiceAdd}
                                                disabled={index !== lastIndex}
                                                title={"Add Service"}
                                            >
                                                <i className="fa fa-plus"></i>
                                            </button> : null
                                        }
                                        {onlyOneField ? null :
                                            <button
                                                type="button"
                                                className="btn btn-danger shadow btn-xs sharp"
                                                onClick={() => handleServiceRemove(index)}
                                                title="Remove Service"
                                            >
                                                <i className="fa fa-trash"></i>
                                            </button>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}

                {/* Purchase Section  */}
                <div className="card-body ">
                    <h4 className="card-title">Purchase Information</h4>
                    <hr />
                    <div className="row">
                        <div className="col-xl-9">
                            <AppSelectControlled
                                items={ModuleNames}
                                name="invoiceType"
                                label="Invoice Type"
                                placeholder="Select Invoice Type"
                                isRequired
                                control={control}
                            />
                        </div>
                        <div className="col-xl-9">
                            <AppInput
                                register={register}
                                name="invoiceAmount"
                                type='number'
                                label={"Invoice Amount"}
                                placeholder="Write Purchase Amount"
                            />
                        </div>
                        <div className="col-xl-12 ">
                            <div className="form-group mb-3 row">
                                <label className="col-lg-3 col-form-label">
                                    Purchase Document <span className="text-danger">&nbsp;*</span>
                                </label>
                                <div className="col-xl-5">
                                    <CustomFileUploader.Single
                                        control={control}
                                        name="purchaseDocument"
                                        btnText="Browse"
                                        acceptedFileTypes={{
                                            'application/pdf': [],
                                            'image/png': [],
                                            'image/jpeg': [],
                                            'image/jpg': []
                                        }}
                                        placeholder="Drop your file here or click to browse"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
        </Fragment >
    )
}