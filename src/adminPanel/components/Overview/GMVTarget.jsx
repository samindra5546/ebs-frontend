import React from 'react';
import { Card } from 'react-bootstrap';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';

const RADIAN = Math.PI / 185;
const data = [
  { name: 'A', value: 10, color: '#e27676' },
  { name: 'B', value: 20, color: '#a5e6a5' },
  { name: 'C', value: 30, color: '#7a7af1' },
  { name: 'D', value: 40, color: '#e2b989' }
];
const cx = 200;
const cy = 240;
const iR = 100;
const oR = 150;
const needleValue = 40;

const needle = (value, data, cx, cy, iR, oR, color) => {
  let total = 0;
  data.forEach((v) => {
    total += v.value;
  });

  const ang = 180.0 * (1 - value / total);
  const lengthFactor = 0.75;
  const length = ((oR - iR) / 2 + iR) * lengthFactor;
  const sin = Math.sin(-RADIAN * ang);
  const cos = Math.cos(-RADIAN * ang);

  const x0 = cx;
  const y0 = cy;

  const x1 = x0 + length * cos;
  const y1 = y0 + length * sin;

  const triangleBaseSize = 10;
  const triangleHeight = 20;

  const x2 = x1 + triangleHeight * cos;
  const y2 = y1 + triangleHeight * sin;

  const x3 = x1 - triangleBaseSize * sin;
  const y3 = y1 + triangleBaseSize * cos;

  const x4 = x1 + triangleBaseSize * sin;
  const y4 = y1 - triangleBaseSize * cos;

  return [
    <line
      key="needle-line"
      x1={x0}
      y1={y0}
      x2={x1}
      y2={y1}
      stroke={'none'}
      strokeWidth="2"
    />,
    <path
      key="needle"
      d={`M${x2},${y2} L${x3},${y3} L${x4},${y4} Z`}
      fill={color}
      stroke="white"
      strokeWidth={'2px'}
    />
  ];
};

const cumulativeValues = data.reduce((acc, curr, index) => {
  const sum = acc.length > 0 ? acc[index - 1] + curr.value : curr.value;
  acc.push(sum);
  return acc;
}, []);

const renderCustomLabel = ({
  cx,
  cy,
  innerRadius,
  outerRadius,
  index,
  startAngle,
  endAngle
}) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 1.5;

  // Position label at the start of the pie chart for value `0`
  const xZero =
    cx +
    (innerRadius + (outerRadius - innerRadius) * 0.9) *
      Math.cos(-startAngle * RADIAN);
  const yZero =
    cy +
    (innerRadius + (outerRadius - innerRadius) * 1.4) *
      Math.sin(-startAngle * RADIAN);

  const xEnd = cx + radius * Math.cos(-endAngle * RADIAN);
  const yEnd = cy + radius * Math.sin(-endAngle * RADIAN);

  return (
    <React.Fragment>
      {index === 0 && (
        <text
          x={xZero}
          y={yZero}
          fill="gray"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14}>
          0
        </text>
      )}
      <text
        x={xEnd}
        y={yEnd}
        fill="gray"
        textAnchor="start"
        dominantBaseline="central"
        fontSize={14}>
        {`${cumulativeValues[index]}`}
      </text>
    </React.Fragment>
  );
};

const GMVTarget = () => {
  return (
    <Card>
      <Card.Title className="fs-4 mt-2">GMV Target</Card.Title>
      <Card.Body>
        <PieChart width={400} height={500}>
          <Pie
            dataKey="value"
            startAngle={250}
            endAngle={-70}
            data={data}
            cx={cx}
            cy={cy}
            label={renderCustomLabel}
            labelLine={false}
            innerRadius={iR}
            outerRadius={oR}
            fill="#8884d8"
            stroke="none">
            {data.map((entry, index) => (
              <Cell key={`cell-${index + 1}`} fill={entry.color} />
            ))}
          </Pie>
          {needle(needleValue, data, cx, cy, iR, oR, '#a0a0a0')}
          <Tooltip />
          <text
            x={cx}
            y={cy}
            fill="gray"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={20}>
            {2000}
          </text>
        </PieChart>
      </Card.Body>
    </Card>
  );
};

export default GMVTarget;

