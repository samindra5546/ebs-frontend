import React from 'react';
import { Card } from 'react-bootstrap';
import { GoDotFill } from 'react-icons/go';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';

const data = [
  { name: 'A', value: 64, color: '#71bfc2' },
  { name: 'B', value: 36, color: '#d182db' }
];
const cx = 160;
const cy = 240;
const iR = 70;
const oR = 120;

const BookingWiseRatio = () => {
  return (
    <Card>
      <Card.Title className="fs-4 mt-2">
        Booking Wise Ratio Cell Till Date
      </Card.Title>
      <Card.Body>
        <div className="d-flex align-items-center">
          <div>
            <span className="d-flex align-items-center">
              <GoDotFill className="text-success fs-3" />
              Domestic 36%
            </span>
            <span className="d-flex align-items-center">
              <GoDotFill className="text-danger fs-3" />
              International 64%
            </span>
          </div>
          <div>
            <PieChart width={300} height={450}>
              <Pie
                dataKey="value"
                startAngle={360}
                endAngle={0}
                data={data}
                cx={cx}
                cy={cy}
                paddingAngle={2}
                labelLine={false}
                innerRadius={iR}
                outerRadius={oR}
                fill="#8884d8"
                stroke="none">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index + 1}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <text
                x={cx}
                y={cy}
                fill="gray"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={20}>
                {100}
              </text>
            </PieChart>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default BookingWiseRatio;
