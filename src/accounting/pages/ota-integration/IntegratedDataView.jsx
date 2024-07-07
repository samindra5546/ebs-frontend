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
    const nodeRef = useRef(null);
    const childNodeRefs = useRef([]);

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

    const getEndPoint = () => {
      switch (level) {
        case 1:
          return opsDeleteEndpoint;
        case 2:
          return voucherTypeDeleteEndpoint;
        case 3:
          return voucherTypeParticularDeleteEndpoint;
        case 4:
          return COA_ParticularDeleteEndpoint;

        default:
          return;
      }
    };

    const { mutate, isLoading: delLoading } = useDelete(
      getEndPoint(),
      onSuccess
    );

    const handleDelete = (item) => {
      let id = item?.id;
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            mutate(id);
          }
        });
      }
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
                    onClick={() => {
                      console.log('Edit');
                      console.log(node);
                    }}
                    className={`btn shadow btn-xs sharp me-1`}
                    style={{
                      backgroundColor: 'var(--primary)'
                    }}>
                    <MdModeEditOutline color="white" size={16} />
                  </button>
                </CommonTooltip>

                <CommonTooltip text="Delete" placement={'bottom'}>
                  <button
                    onClick={() => handleDelete(node)}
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

