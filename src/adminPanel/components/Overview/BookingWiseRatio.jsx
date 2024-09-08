import React, { useEffect, useState } from 'react';
import { GoDotFill } from 'react-icons/go';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import NoDataImage from '../../../../src/images/background/empty.svg';
import { formatNum } from '../../../utilities/helperUtils';

const color = [{ code: '#71bfc2' }, { code: '#d182db' }];

const cx = 160;
const cy = 150;
const iR = 80;
const oR = 130;
const BookingWiseRatio = ({ data }) => {
  const [result, setResult] = useState([]);

  useEffect(() => {
    if (data && typeof data === 'object') {
      const result = Object.keys(data)
        .filter(
          (key) =>
            key !== 'total' &&
            key !== 'domesticToalTickets' &&
            key !== 'internationTotalTickets'
        )
        .map((key) => {
          return {
            name: key.charAt(0).toUpperCase() + key.slice(1),
            value: data[key]
          };
        });
      setResult(result);
    }
  }, [data]);

  if (!data) {
    return null;
  }

  const CustomTooltip = ({
    active,
    payload,
    domesticToalTickets,
    internationTotalTickets
  }) => {
    if (active && data && typeof data === 'object') {
      const { name } = payload[0].payload;
      const netAmount =
        name === 'Domestic' ? domesticToalTickets : internationTotalTickets;
      const type = name === 'Domestic' ? 'Domestic' : 'International';

      return (
        <div className="custom-tooltip">
          <p>{`${type}: ${formatNum(netAmount)}`}</p>
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      <h2 className="fs-4 mt-2">Booking Wise Ratio Cell Till Date</h2>
      {data?.total ? (
        <div className="d-flex align-items-center">
          <div>
            <span className="d-flex align-items-center">
              <GoDotFill className="fs-3" style={{ color: '#71bfc2' }} />
              Domestic {data?.domestic}%
            </span>
            <span className="d-flex align-items-center">
              <GoDotFill className="fs-3" style={{ color: '#d182db' }} />
              International {data?.international}%
            </span>
          </div>
          <div>
            <PieChart width={300} height={320}>
              <Pie
                dataKey="value"
                startAngle={360}
                endAngle={0}
                data={result}
                cx={cx}
                cy={cy}
                paddingAngle={2}
                labelLine={false}
                innerRadius={iR}
                outerRadius={oR}
                fill="#8884d8"
                stroke="none">
                {color.map((entry, index) => (
                  <Cell key={`cell-${index + 1}`} fill={entry.code} />
                ))}
              </Pie>
              <Tooltip
                content={
                  <CustomTooltip
                    domesticToalTickets={data?.domesticToalTickets}
                    internationTotalTickets={data?.internationTotalTickets}
                  />
                }
              />
              <text
                x={cx}
                y={cy}
                fill="black"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={15}>
                {formatNum(data?.total)}
              </text>
            </PieChart>
          </div>
        </div>
      ) : (
        <div>
          <img className="empty-image" src={NoDataImage} alt="empty" />
        </div>
      )}
    </div>
  );
};

export default BookingWiseRatio;
