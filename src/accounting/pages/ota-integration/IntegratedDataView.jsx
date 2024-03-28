import React, { useState, useEffect } from 'react';
import {
  ServicesColumn,
  OperationsColumn,
  VoucherTypesColumn,
  VoucherTypeAndParticularMapsColumns,
  ChartOfAccountAndParticularMapsColumns
} from './IntegratedDataConfig';

const getRandomId = () => {
  return Math.random().toString(36).substr(2, 9);
};

const TreeNode = ({ node, cols = [], level = 0, bgCol = '#E6E6FA' }) => {
  const [expanded, setExpanded] = useState(false);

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
        return 'COA-Particular Map';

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

  return (
    <div>
      <div
        style={{
          background: bgCol ?? '',
          borderRadius: '5px'
        }}
        className={`table-responsive p-3 mb-2 }`}>
        <p
          className="fs-4"
          onClick={toggleExpanded}
          style={{
            cursor: 'pointer'
          }}>
          <strong>
            {expanded ? '[-] ' : '[+] '}
            {`Level ${level + 1}:`}
          </strong>{' '}
          <span>{levelDecider(level)}</span>
        </p>
        <table className="table table-bordered border-primary">
          <thead>
            <tr
              style={{
                background: 'var(--primary)',
                color: '#fff',
                textAlign: 'center'
              }}>
              {cols.length > 0 &&
                cols.map((col) => <th key={getRandomId()}>{col.name}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              {cols.length > 0 &&
                cols.map((col) => (
                  <td key={getRandomId()}>
                    {col.objectKey
                      ? booleanToString(node[col.objectKey]?.[col.accessor])
                      : booleanToString(node[col.accessor])}
                  </td>
                ))}
            </tr>
          </tbody>
        </table>
      </div>

      {expanded && (
        <div>
          {node.operations?.map((operation) => (
            <TreeNode
              level={1}
              key={getRandomId()}
              node={operation}
              cols={OperationsColumn}
              bgCol={'#BB8FCE'}
            />
          ))}
          {node.voucherTypes?.map((voucher) => (
            <TreeNode
              level={2}
              key={getRandomId()}
              node={voucher}
              cols={VoucherTypesColumn}
              bgCol={'#ABEBC6 '}
            />
          ))}
          {node.voucherTypeAndParticularMaps?.map((voucherMap) => (
            <TreeNode
              level={3}
              key={getRandomId()}
              node={voucherMap}
              cols={VoucherTypeAndParticularMapsColumns}
              bgCol={'#DA70D6'}
            />
          ))}
          {node.voucherParticular?.chartOfAccountAndParticularMaps?.map(
            (chartMap) => (
              <TreeNode
                level={4}
                key={getRandomId()}
                node={chartMap}
                cols={ChartOfAccountAndParticularMapsColumns}
                bgCol={'#5D6D7E'}
              />
            )
          )}
        </div>
      )}
    </div>
  );
};

const IntegratedDataView = ({ data }) => {
  return (
    <div>
      {data.map((node) => (
        <TreeNode key={getRandomId()} node={node} cols={ServicesColumn} />
      ))}
    </div>
  );
};

export default IntegratedDataView;

