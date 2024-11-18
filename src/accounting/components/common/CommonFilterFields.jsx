//hook
import { useState } from 'react';
import { useForm } from 'react-hook-form';

//components
import { Button, Col, Row } from 'react-bootstrap';
import CommonInputFields from '../common/CommonInputFields';

// APIs
import { API } from '../../api/endpoints';

//notification toast
import { BiSearch } from 'react-icons/bi';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import SearchModal from '../common/SearchModal';
import AccDatePickerController from './AccDatePickerController';
import AccReactSelectInputController from './FormController/AccReactSelectInputController';
// import formatDate from '../../utils/formatDate';

const CommonFilterFields = ({
  fields,
  getSearchFieldsValue,
  refetch,
  searchValues,
  setSearchPage
}) => {
  const [showModal, setShowModal] = useState(false);

  const nonEmptySearchValues = Object.fromEntries(
    Object.entries(searchValues || {})?.filter(([_, value]) => value !== '')
  );
  // All Function
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: nonEmptySearchValues ? nonEmptySearchValues : null
  });

  const _handleSubmit = (data) => {
    setSearchPage && setSearchPage(1);

    const payload = Object.fromEntries(
      Object.entries(data || {})?.filter(([_, value]) => value !== '')
    );

    getSearchFieldsValue(payload);
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    obj?.accountNo && setValue('accParent', obj?.accountNo);
  };

  // console.log(fields)
  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.length > 0 &&
              fields?.map((field) =>
                field.isSearchable ? (
                  <Col xs={12} sm={6} key={field?.name}>
                    <div className="position-relative">
                      <div className="mb-3 form-group row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor={`val-${field?.name}`}>
                          {field?.label}
                          {/* <span className="text-danger">&nbsp;*</span> */}
                        </label>
                        <div className="col-lg-8">
                          <ReactSelectInputController
                            control={control}
                            name={field?.name}
                            options={
                              field?.options?.map((item) => ({
                                id: item[field.dataValue],
                                name: item[field.dataLabel]
                              })) ?? []
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </Col> //reactInputDropDown
                ) : field.type == 'date' ? (
                  <Col xs={12} sm={6} key={field?.name}>
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label "
                        htmlFor="val-validFrom ">
                        {field?.label}
                      </label>
                      <div className="col-lg-8">
                        <AccDatePickerController
                          control={control}
                          name={field?.name}
                          dateOnly
                          canEdit
                        />
                      </div>
                    </div>
                  </Col>
                ) : field.type == 'reactInputDropDown' ? (
                  <Col xs={12} sm={6} key={field?.name}>
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label "
                        htmlFor="val-validFrom ">
                        {field?.label}
                      </label>
                      <div className="col-lg-8">
                        <AccReactSelectInputController
                          control={control}
                          options={field?.options}
                          name={field?.name}
                          isClearable
                        />
                      </div>
                    </div>
                  </Col>
                ) : (
                  <Col xs={12} sm={6} key={field?.name}>
                    <div className="position-relative">
                      <CommonInputFields
                        label={field?.label}
                        errors={errors}
                        type={field?.type}
                        name={field?.name}
                        control={control}
                        {...field}
                        {...(field?.name === 'accParent' && {
                          asyncOptionsUrl:
                            API.ChartOfParentAccountGetByGLCodeAndTypeId +
                            `?isActive=true&glCode=`
                        })}
                      />
                      {field?.name === 'accParent' && (
                        <Button
                          className="position-absolute top-0 "
                          variant="outline-primary"
                          style={{ padding: 6, left: '77%' }}>
                          <BiSearch
                            size={25}
                            onClick={() => {
                              setShowModal(true);
                            }}
                          />
                        </Button>
                      )}
                    </div>
                  </Col>
                )
              )}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button type="submit" variant="primary" className="mt-2">
              {'Search'}
            </Button>
            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                getSearchFieldsValue({});
                refetch();
                const emptyObject = {};
                for (const key in nonEmptySearchValues) {
                  // eslint-disable-next-line no-prototype-builtins
                  if (nonEmptySearchValues?.hasOwnProperty(key)) {
                    emptyObject[key] = '';
                  }
                }
                reset(emptyObject);
              }}>
              Clear
            </button>
          </div>
        </form>
        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={'p'}
          getItemFromParentGlTable={getItemFromParentGlTable}
        />
      </div>
    </div>
  );
};

export default CommonFilterFields;
