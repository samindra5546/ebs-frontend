import React, {
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect
} from 'react';
import {
  ServicesColumn,
  OperationsColumn,
  VoucherTypesColumn,
  VoucherTypeAndParticularMapsColumns,
  ChartOfAccountAndParticularMapsColumns
} from './IntegratedDataConfig';
import CommonTooltip from '../../components/common/CommonTooltip';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { Button } from 'react-bootstrap';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import CommonInputFields from '../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import AccReactSelectInputController from '../../components/common/FormController/AccReactSelectInputController';
import useGET from '../../hooks/use-get.hook';
import usePut from '../../hooks/use-put.hook';

const getRandomId = () => {
  return Math.random().toString(36).substr(2, 9);
};

const EachRow = ({ name, value }) => {
  return (
    <div className="row align-items-center">
      <div className="col-6 fs-5">{`${name} => `}</div>
      <div className="col-6 fs-5">{value}</div>
    </div>
  );
};

const UpdateOperationForm = ({ handleSubmit, onSubmit, control }) => {
  const serviceDropDown = [
    {
      name: 'Flight',
      id: 1
    },
    {
      name: 'Tour',
      id: 2
    },
    {
      name: 'Visa',
      id: 3
    },
    {
      name: 'TravelInsurance',
      id: 4
    },
    {
      name: 'GroupFare',
      id: 5
    },
    {
      name: 'MeetAndGreet',
      id: 6
    },
    {
      name: 'Hotel',
      id: 7
    },
    {
      name: 'Umrah',
      id: 8
    },
    {
      name: 'CashOnDelivery',
      id: 9
    }
  ];

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <CommonInputFields
              name={'operationName'}
              placeholder="Operation Name"
              type={'text'}
              control={control}
              label={'Operation:'}
              // errors={errors}
              // readOnly
            />
          </div>
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Service:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={serviceDropDown}
                  name="serviceId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={false}>
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

const UpdateVoucherTypeForm = ({ handleSubmit, onSubmit, control }) => {
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <CommonInputFields
              name={'voucherName'}
              placeholder="Voucher Name"
              type={'text'}
              control={control}
              label={'Voucher:'}
              // errors={errors}
              // readOnly
            />
          </div>

          <div className="col-12">
            <CommonInputFields
              name={'code'}
              placeholder="Code"
              type={'text'}
              control={control}
              label={'Code:'}
              // errors={errors}
              // readOnly
            />
          </div>

          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Operation:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={OperationOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={false}>
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

const TreeNode = forwardRef(
  (
    {
      node,
      cols = [],
      level = 0,
      bgCol = '#E6E6FA',
      canModify = true,
      onExpand,
      refetch
    },
    ref
  ) => {
    const [expanded, setExpanded] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const nodeRef = useRef(null);
    const childNodeRefs = useRef([]);

    const {
      // register,
      handleSubmit,
      reset,
      control,
      setValue,
      // clearErrors,
      formState: { errors }
    } = useForm({
      // resolver: yupResolver(operationAddSchema),
      // values: {
      // operationName: editableItem?.operationName,
      // serviceId: editableItem?.serviceId
      // }
    });

    useImperativeHandle(ref, () => ({
      scrollIntoView: () => {
        if (nodeRef.current) {
          nodeRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'end'
          });
        }
      }
    }));

    useEffect(() => {
      if (expanded && childNodeRefs.current.length > 0) {
        onExpand(childNodeRefs.current[0]);
      }
    }, [expanded]);

    const toggleExpanded = () => {
      setExpanded((prev) => !prev);
      setShowForm(false);
    };

    const levelDecider = (level) => {
      switch (level) {
        case 0:
          return 'Services';
        case 1:
          return 'Operations';
        case 2:
          return 'Voucher Types';
        case 3:
          return 'Voucher Types - Particular Map';
        case 4:
          return 'Chart of Account - Particular Map';
        default:
          return '';
      }
    };

    const booleanToString = (data) => {
      switch (data) {
        case true:
          return 'Yes';
        case false:
          return 'No';
        default:
          return data;
      }
    };

    const onSuccess = (message) => {
      notifySuccess(message);
      refetch();
    };

    // Delete Operation
    const opsDeleteEndpoint = API.DEL_OPERATION;
    const voucherTypeDeleteEndpoint = API.DEL_VOUCHER_TYPE;
    const voucherTypeParticularDeleteEndpoint = API.DEL_VOUCHER_TYPE_PARTICULAR;
    const COA_ParticularDeleteEndpoint = API.DEL_VOUCHER_PARTICULAR_GL_MAP_API;

    // Update Operation
    const opsUpdateEndpoint = API.UPDATE_OPERATION;
    const voucherTypeUpdateEndpoint = API.UPDATE_VOUCHER_TYPE;
    const voucherTypeParticularUpdateEndpoint =
      API.UPDATE_VOUCHER_TYPE_PARTICULAR;
    const COA_ParticularUpdateEndpoint =
      API.UPDATE_VOUCHER_PARTICULAR_GL_MAP_API;

    const getEndPoint = () => {
      switch (level) {
        case 1:
          return { del: opsDeleteEndpoint, put: opsUpdateEndpoint };
        case 2:
          return {
            del: voucherTypeDeleteEndpoint,
            put: voucherTypeUpdateEndpoint
          };
        case 3:
          return {
            del: voucherTypeParticularDeleteEndpoint,
            put: voucherTypeParticularUpdateEndpoint
          };
        case 4:
          return {
            del: COA_ParticularDeleteEndpoint,
            put: COA_ParticularUpdateEndpoint
          };

        default:
          return;
      }
    };

    const setInitialValues = () => {
      reset();
      switch (level) {
        case 1:
          setValue('operationName', node?.operationName);
          setValue('serviceId', node?.serviceId);
          setValue('id', node?.id);

          break;
        case 2:
          setValue('operationId', node?.operationId);
          setValue('voucherName', node?.voucherName);
          setValue('code', node?.code);
          setValue('id', node?.id);

          break;

        default:
          return;
      }
    };

    const { mutate, isLoading: delLoading } = useDelete(
      getEndPoint()?.del,
      onSuccess
    );

    const { mutate: updateMutation, isLoading: updateOperationInProgress } =
      usePut(getEndPoint()?.put, onSuccess);

    const handleDelete = () => {
      let id = node?.id;
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            mutate(id);
          }
        });
      }
    };

    const onSubmit = (data) => {
      updateMutation(data);
    };

    const handleEdit = () => {
      setShowForm((prev) => !prev);
      console.log(node);
      console.log(level);
      setInitialValues();
    };

    return (
      <div
        ref={nodeRef}
        style={{
          display: 'flex',
          gap: '15px'
        }}>
        <div
          style={{
            background: bgCol ?? '',
            borderRadius: '5px',
            minWidth: '400px',
            marginBottom: '15px'
          }}
          className={`p-3`}>
          <div className="d-flex justify-content-between align-items-center">
            {/* {!(level >= 4) && ( */}
            <Button
              className="fs-4"
              onClick={toggleExpanded}
              size="sm"
              // variant="outline-primary"
              disabled={level === 4}
              style={
                {
                  // cursor: level === 4 ? '' : 'pointer',
                  // display: 'flex',
                  // flexDirection: 'column'
                }
              }>
              {/* <strong> */}
              {/* {level === 4 ? '' : expanded ? '[-] ' : '[+] '} */}
              {level === 4 ? 'Final' : `Level : ${level + 1}`}
              {/* </strong>{' '} */}
            </Button>
            {/* )} */}
            <strong className="mx-3 text-center">{levelDecider(level)}</strong>

            {canModify && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center'
                }}>
                <CommonTooltip text="Edit" placement={'bottom'}>
                  <button
                    onClick={handleEdit}
                    className={`btn shadow btn-xs sharp me-1`}
                    disabled={updateOperationInProgress}
                    style={{
                      backgroundColor: 'var(--primary)'
                    }}>
                    <MdModeEditOutline color="white" size={16} />
                  </button>
                </CommonTooltip>

                <CommonTooltip text="Delete" placement={'bottom'}>
                  <button
                    onClick={handleDelete}
                    className={`btn shadow btn-xs sharp me-1`}
                    disabled={delLoading}
                    style={{
                      backgroundColor: '#eb5757'
                    }}>
                    <MdDelete color="white" size={16} />
                  </button>
                </CommonTooltip>
              </div>
            )}
          </div>

          <div
            style={{ border: '1px solid white', borderRadius: '5px' }}
            className="p-3 mt-3">
            <div className="row mb-2">
              <div className="col-6">
                <strong>Properties</strong>
              </div>
              <div className="col-6">
                <strong>Values</strong>
              </div>
            </div>

            {cols.length > 0 &&
              cols.map((col) => (
                <div key={getRandomId()} style={{}}>
                  {col.objectKey ? (
                    <EachRow
                      name={col.name}
                      value={booleanToString(
                        node[col.objectKey]?.[col.accessor]
                      )}
                    />
                  ) : (
                    <EachRow
                      name={col.name}
                      value={booleanToString(node[col.accessor])}
                    />
                  )}
                </div>
              ))}
          </div>

          {level === 1 && (
            <>
              {showForm && (
                <div
                  style={{ border: '1px solid white', borderRadius: '5px' }}
                  className="p-3 mt-3">
                  <UpdateOperationForm
                    handleSubmit={handleSubmit}
                    onSubmit={onSubmit}
                    control={control}
                  />
                </div>
              )}
            </>
          )}
          {level === 2 && (
            <>
              {showForm && (
                <div
                  style={{ border: '1px solid white', borderRadius: '5px' }}
                  className="p-3 mt-3">
                  <UpdateVoucherTypeForm
                    handleSubmit={handleSubmit}
                    onSubmit={onSubmit}
                    control={control}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {expanded && (
          <div>
            {node.operations?.map((operation, index) => (
              <TreeNode
                level={1}
                key={getRandomId()}
                node={operation}
                cols={OperationsColumn}
                bgCol={'#BB8FCE'}
                onExpand={onExpand}
                refetch={refetch}
                ref={(el) => (childNodeRefs.current[index] = el)}
              />
            ))}
            {node.voucherTypes?.map((voucher, index) => (
              <TreeNode
                level={2}
                key={getRandomId()}
                node={voucher}
                cols={VoucherTypesColumn}
                bgCol={'#ABEBC6 '}
                onExpand={onExpand}
                refetch={refetch}
                ref={(el) => (childNodeRefs.current[index] = el)}
              />
            ))}
            {node.voucherTypeAndParticularMaps?.map((voucherMap, index) => (
              <TreeNode
                level={3}
                key={getRandomId()}
                node={voucherMap}
                cols={VoucherTypeAndParticularMapsColumns}
                bgCol={'#1df1fc'}
                onExpand={onExpand}
                refetch={refetch}
                ref={(el) => (childNodeRefs.current[index] = el)}
              />
            ))}
            {node.voucherParticular?.chartOfAccountAndParticularMaps?.map(
              (chartMap, index) => (
                <TreeNode
                  level={4}
                  key={getRandomId()}
                  node={chartMap}
                  cols={ChartOfAccountAndParticularMapsColumns}
                  bgCol={'#ffbd80'}
                  onExpand={onExpand}
                  refetch={refetch}
                  ref={(el) => (childNodeRefs.current[index] = el)}
                />
              )
            )}
          </div>
        )}
      </div>
    );
  }
);

const IntegratedDataView = ({ data, refetch }) => {
  const containerRef = useRef(null);

  const handleNodeExpand = (nodeRef) => {
    if (nodeRef && nodeRef.scrollIntoView) {
      nodeRef.scrollIntoView();
    }
  };

  return (
    <div ref={containerRef} style={{ overflowX: 'auto' }}>
      {data.map((node) => (
        <TreeNode
          key={getRandomId()}
          node={node}
          cols={ServicesColumn}
          canModify={false}
          onExpand={handleNodeExpand}
          refetch={refetch}
        />
      ))}
    </div>
  );
};

export default IntegratedDataView;

