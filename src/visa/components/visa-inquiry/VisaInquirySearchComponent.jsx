import {Button, Modal} from "react-bootstrap";
import {IoIosCloseCircleOutline} from "react-icons/io";
import CustomSearchable from "../../../tour/components/hook-form-components/CustomSearchable";
import FormLabel from "../../../tour/components/common/FormLabel";
import {CustomInput} from "../../../tour/components/hook-form-components";
import {Controller} from "react-hook-form";
import React from "react";

export const VisaInquirySearchComponent = ({isModalOpen, setIsModalOpen, visaInquiries, modes, countries, control, resetForm, handleSubmit, onSubmit }) => {
    return (
        <Modal
            show={isModalOpen}
            size="lg"
            onEscapeKeyDown={() => setIsModalOpen(false)}>
            <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
                <Modal.Header>
                    <Modal.Title>Advance Search</Modal.Title>
                    <IoIosCloseCircleOutline
                        onClick={() => setIsModalOpen(false)}
                        style={{
                            width: '32px',
                            height: '32px',
                            color: 'red',
                            cursor: 'pointer'
                        }}
                    />
                </Modal.Header>
                <Modal.Body>
                    <div className="row g-4">
                        <div className="col-lg-6">
                            <CustomSearchable
                                control={control}
                                name="inquiryNumber"
                                label="Request ID"
                                options={visaInquiries?.content}
                                inlineLabel={false}
                                conditions={{
                                    getOptionLabel: (option) => option?.inquiryNumber,
                                    getOptionValue: (option) => option?.inquiryNumber,
                                    isClearable: true
                                }}
                            />
                        </div>
                        <div className="col-lg-6">
                            <CustomSearchable
                                control={control}
                                name="mode"
                                label="Visa Mode"
                                options={modes}
                                inlineLabel={false}
                                conditions={{
                                    getOptionLabel: (option) => option?.displayName,
                                    getOptionValue: (option) => option?.id,
                                    isClearable: true
                                }}
                            />
                        </div>
                        <div className="col-lg-6">
                            <CustomSearchable
                                control={control}
                                name="country"
                                label="Country"
                                options={countries}
                                inlineLabel={false}
                                conditions={{
                                    getOptionLabel: (option) => option?.displayName,
                                    getOptionValue: (option) => option?.id,
                                    isClearable: true
                                }}
                            />
                        </div>
                        <div className="col-lg-6">
                            <CustomSearchable
                                control={control}
                                name="name"
                                label="Booking Customer Name"
                                options={visaInquiries?.content}
                                inlineLabel={false}
                                conditions={{
                                    getOptionLabel: (option) => option?.name,
                                    getOptionValue: (option) => option?.name,
                                    isClearable: true
                                }}
                            />
                        </div>
                        <div className="col-lg-12">
                            <FormLabel title="Date Range" />
                            <div className="row mt-1">
                                <div className="col-lg-6">
                                    <FormLabel title="From Date" />
                                    <CustomInput
                                        control={control}
                                        name="fromDate"
                                        type="date"
                                        hideLabel
                                    />
                                </div>
                                <div className="col-lg-6">
                                    <FormLabel title="To Date" />
                                    <CustomInput
                                        control={control}
                                        name="toDate"
                                        type="date"
                                        hideLabel
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6"></div>
                        <div className="col-lg-12">
                            <div>
                                <FormLabel title="Inquiry Status" />
                                <Controller
                                    name="status"
                                    control={control}
                                    render={({ field: { value, onChange } }) => (
                                        <div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                    className="form-check-input me-0"
                                                    type="radio"
                                                    checked={value === 1}
                                                    onChange={() => {
                                                        onChange(1);
                                                    }}
                                                    id="status1"
                                                />
                                                <label className="form-check-label" htmlFor="status1">
                                                    Pending
                                                </label>
                                            </div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                    className="form-check-input me-0"
                                                    type="radio"
                                                    checked={value === 2}
                                                    onChange={() => {
                                                        onChange(2);
                                                    }}
                                                    id="status2"
                                                />
                                                <label className="form-check-label" htmlFor="status2">
                                                    Lead
                                                </label>
                                            </div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                    className="form-check-input me-0"
                                                    type="radio"
                                                    checked={value === 3}
                                                    onChange={() => {
                                                        onChange(3);
                                                    }}
                                                    id="status3"
                                                />
                                                <label className="form-check-label" htmlFor="status3">
                                                    Booked
                                                </label>
                                            </div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                    className="form-check-input me-0"
                                                    type="radio"
                                                    checked={value === 4}
                                                    onChange={() => {
                                                        onChange(4);
                                                    }}
                                                    id="status4"
                                                />
                                                <label className="form-check-label" htmlFor="status4">
                                                    Declined
                                                </label>
                                            </div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                    className="form-check-input me-0"
                                                    type="radio"
                                                    checked={value === 5}
                                                    onChange={() => {
                                                        onChange(5);
                                                    }}
                                                    id="status5"
                                                />
                                                <label className="form-check-label" htmlFor="status5">
                                                    Closed
                                                </label>
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <div className="w-100 d-flex justify-content-end align-items-center gap-2">
                        <Button variant="secondary" className="px-5" type="submit">
                            Search
                        </Button>
                        <Button
                            variant="outline-secondary"
                            className="px-5"
                            type="reset"
                            onClick={() => resetForm()}>
                            Reset
                        </Button>
                    </div>
                </Modal.Footer>
            </form>
        </Modal>
    )
}