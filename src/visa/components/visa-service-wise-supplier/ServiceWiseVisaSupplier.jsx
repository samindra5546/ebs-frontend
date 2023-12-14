import TourPageTitle from "../../../tour/components/common/TourPageTitle";
import React, {Fragment, useRef, useState} from "react";
import Select from "react-select";
import {useForm} from "react-hook-form";
import {useTourPost, useTourQuery} from "../../../tour/tour-api/tourQueryClient";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from 'yup';
import {VisaSupplierListComponent} from "./VisaSupplierListComponent";
import {useVisaPost, useVisaQuery} from "../../visa-api/visaQueryClient";


export const ServiceWiseVisaSupplier = () => {
    const inputFormRef = useRef(null);
    const typeaheadRef = useRef();
    const [isSaveSuccess, setIsSaveSuccess] = useState(false);
    const [selectedSupplierDropdown, setSelectedSupplierDropdown] = useState([]);

    //visa supplier create schema
    const visaSupplierSchema = yup
        .object({
            supplierId: yup
                .number()
                .required('Supplier is required'),
            remarks: yup
                .string()
                .max(250,"Remarks can't be greater than 250 characters")
        })
        .required();

    //POST Add Visa Supplier
    const {
        mutate: addVisaSupplierMutate,
        isLoading: addVisaSupplierLoading
    } = useVisaPost(`/visaSuppliers`, {
        onSuccess: (response) => {
            setIsSaveSuccess(true);
            clearErrors();
        }
    });

    const {
        register,
        handleSubmit,
        setValue,
        clearErrors,
        reset,
        formState: { errors }
    } = useForm({
        mode: 'all',
        resolver: yupResolver(visaSupplierSchema)
    });

    const handleReset = () => {
        clearErrors();
        reset();
        setSelectedSupplierDropdown([]);
        setValue('supplierId',null);
    }

    const onSubmit = (data) => {
        addVisaSupplierMutate(data);
    };

    const customReactSelectStyles = {
        control: (defaultStyles) => ({
            ...defaultStyles,
            padding: '5px !important',
            fontSize: '1rem',
            fontWeight: '400',
            lineHeight: '1.5',
            color: '#212529',
            backgroundColor: '#fff',
            border: '1px solid #212529 !important',
            borderRadius: '0.625rem',
            marginBottom: '10px'
        })
    };

    // get all common supplier list
    const {
        data: allSupplierList
    } = useVisaQuery(
        [`supplier_list`],
        `/visaSuppliers/supplierDropDown`
    );

    const supplierOptionList = allSupplierList?.map((item) => ({
        label: item?.displayName,
        value: item?.id
    }));

    return(
        <>
            <TourPageTitle
                activeMenu={'Service Wise Supplier List'}
                motherMenu="Visa Configurations"
                pageContent="Service Wise Supplier List"
            />

            <div className="px-2">
                <h2 className="">Service Wise Supplier</h2>
            </div>

            <Fragment>
                <div ref={inputFormRef} />
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="card">
                                <div className="card-header">
                                    <h4 className="card-title">Add Service Wise Supplier</h4>
                                </div>

                                <div className="card-body">
                                    <div className="form-validation">
                                        <div className="row">
                                            <div className="col-lg-12">
                                                <div className="form-group row mb-3">
                                                    <label
                                                        htmlFor="inquiry_list"
                                                        className="col-lg-3 col-form-label">
                                                        Supplier Name/Code
                                                        <span className="text-danger ps-1">*</span>
                                                    </label>
                                                    <div className="col-lg-9 mt-2">
                                                        <Select
                                                            placeholder="Write Supplier Name/Code"
                                                            ref={typeaheadRef}
                                                            {...register('supplierId')}
                                                            value={selectedSupplierDropdown}
                                                            options={
                                                                supplierOptionList ? supplierOptionList : []
                                                            }
                                                            onChange={(e) => {
                                                                setValue('supplierId',e.value,{shouldValidate: true})
                                                                setSelectedSupplierDropdown(e);
                                                            }}
                                                            styles={customReactSelectStyles}
                                                        />
                                                        {errors && (
                                                            <p className="text-danger m-0">
                                                                {errors?.supplierId?.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-lg-12">
                                                <div className="form-group row">
                                                    <label
                                                        htmlFor="inquiry_list"
                                                        className="col-lg-3 col-form-label">
                                                        Remarks
                                                    </label>
                                                    <div className="col-lg-9 mt-2">
                                                        <textarea
                                                            placeholder="Write Remarks"
                                                            rows={4}
                                                            {...register('remarks')}
                                                            className="form-control border-dark"
                                                        />
                                                        {errors && (
                                                            <p className="text-danger m-0">
                                                                {errors?.remarks?.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 d-flex flex-row justify-content-end mr-10">
                                            <div>
                                                <button
                                                    type="submit"
                                                    style={{
                                                        backgroundColor: '#362465',
                                                        color: 'white',
                                                        marginRight: '10px',
                                                        padding: '20px 35px',
                                                        fontSize: '16px',
                                                        fontWeight: 'bold'
                                                    }}
                                                    className="btn">
                                                    Save
                                                </button>
                                            </div>
                                            <div>
                                                <button
                                                    type="reset"
                                                    style={{
                                                        backgroundColor: '#FFFFFF',
                                                        color: '#362465',
                                                        padding: '20px 35px',
                                                        border: '1px solid #777777',
                                                        fontSize: '16px',
                                                        fontWeight: 'bold'
                                                    }}
                                                    className="btn"
                                                    onClick={handleReset}
                                                >
                                                    Reset
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </Fragment>

            <div>
                <VisaSupplierListComponent
                    isSaveSuccess={isSaveSuccess}
                    setIsSaveSuccess={setIsSaveSuccess}
                />
            </div>
        </>
    )
};