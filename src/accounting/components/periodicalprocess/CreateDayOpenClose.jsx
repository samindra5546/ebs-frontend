import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import 'react-datepicker/dist/react-datepicker.css';
import { useForm } from 'react-hook-form';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import formatDate from '../../utils/formatDate';
import CommonInputFields from '../common/CommonInputFields';
import DayOpenCloseSchema from './validation/DayOpenSchema';

const CreateDayOpenClose = ({ refetch }) => {
  const [id, setId] = useState();

  const { data: getOpenData, refetch: refetchDayOpenClose } = useGET(
    API.GetDayOpenClose + (id ? `branchId=${id}` : '')
  ); // Only add branchId if id is not null

  //? remvoe this log
  console.log(' data: ', getOpenData);
  console.log('id: ', id);

  const initDate = '0001-01-01T00:00:00';

  const fnSetDefaultOpenDate = (openDate) => {
    if (openDate) {
      if (openDate.toString() !== initDate) {
        return dateFormatter(openDate);
      } else {
        return dateFormatter(new Date());
      }
    } else {
      return null;
    }

    // ? remove
    // getOpenData ? getOpenData.data?.dateToBeOpen ? getOpenData?.data?.dateToBeOpen
    //       : dateFormatter(new Date())
    //     : "",
  };

  const fnSetDefaultCloseDate = (closeDate) => {
    if (closeDate) {
      if (closeDate.toString() !== initDate) {
        return dateFormatter(closeDate);
      } else {
        return null;
      }
    } else {
      return null;
    }

    //? remove
    // getOpenData ? getOpenData.data?.dateToBeClosed ? getOpenData?.data?.dateToBeClosed
    //       : dateFormatter(new Date())
    //     : '',
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(DayOpenCloseSchema),
    defaultValues: {
      closeDate: fnSetDefaultCloseDate(getOpenData?.data?.dateToBeClosed ?? ''),
      openDate: fnSetDefaultOpenDate(getOpenData?.data?.dateToBeOpen ?? '')
    }
  });

  const getSelectedValue = (obj) => {
    if (!obj) return;
    setId(obj?.id);
  };

  useEffect(() => {
    if (id) {
      setValue('closeDate', getOpenData?.data?.dateToClose ?? '');
      setValue('openDate', getOpenData?.data?.dateToBeOpen ?? '');
    } else {
      setValue('closeDate', '');
      setValue('openDate', '');
    }
  }, [id, getOpenData]);

  const onSuccess = (message) => {
    notifySuccess(message);

    refetch();
    refetchDayOpenClose();
    refetchBranchSelect();
  };

  const apiEndpoint = API.PostDayOpenClose;
  const { mutate: submitDayOpenClose, refetch: refetchBranchSelect } = usePost(
    apiEndpoint,
    onSuccess
  );

  const _handleSubmit = (data) => {
    const payload = {
      dateToBeClosed: formatDate(data?.closeDate),
      branchId: data?.branchId
    };

    submitDayOpenClose(payload);
  };

  // custom label for branch input
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
  };

  return (
    <Fragment>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              <Col>
                <fieldset
                  className="border  rounded"
                  style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {'Day Open / Closing'}
                  </legend>
                  <div className="  pt-3">
                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Branch "
                        errors={errors}
                        type="dropdown"
                        placeholder="Select Branch Name"
                        required="true"
                        name="branchId"
                        fnCustomLabel={fnCustomLabel}
                        control={control}
                        asyncOptionsUrl={
                          API.Branchdropdownyear + '?isActive=true '
                        }
                        dataLabel="name"
                        dataValue="id"
                        getSelectedValue={getSelectedValue}
                        // {...field}
                      />
                    </div>

                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Day To Close"
                        errors={errors}
                        type="date"
                        placeholder="Close Date"
                        name="closeDate"
                        control={control}
                        disabled="true"
                        // {...field}
                      />
                    </div>

                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Day To Be Open "
                        errors={errors}
                        type="date"
                        placeholder="Open Date"
                        name={'openDate'}
                        control={control}
                        disabled="true"
                        // {...field}
                      />
                    </div>
                  </div>
                </fieldset>
              </Col>
            </Row>
            <div className="d-flex align-items-center justify-content-center pt-1 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                Confirm
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => {
                  reset();
                  setId(null);
                }}>
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>
    </Fragment>
  );
};

export default CreateDayOpenClose;
