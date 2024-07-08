import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { successColorCode } from '../../../../utilities/colorCode';

const HighestSellingRoutesChart = ({ cData }) => {
  const [chartData, setChartData] = useState({
    series: [
      {
        name: 'Routes',
        data: cData?.map((item = {}, idx) => item.sellingAmount)
      }
    ],
    options: {
      chart: {
        type: 'bar',
        height: 230,
        toolbar: {
          show: false
        }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '40px',
          dataLabels: {
            position: 'top'
          }
        }
      },
      colors: [successColorCode],
      legend: {
        show: false,
        position: 'top',
        horizontalAlign: 'left'
      },
      dataLabels: {
        enabled: false,
        offsetX: -6,
        style: {
          fontSize: '12px'
          // colors: ["#fff"],
        }
      },
      stroke: {
        show: false
      },
      yaxis: {
        lines: {
          show: false
        }
      },
      xaxis: {
        show: false,
        categories: cData?.map((item = {}, idx) => item.routeName)
      }
    }
  });
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <h4 className="text-uppercase">
            Highest Selling <span className="text-success">Routes</span>
          </h4>
        </div>
      </div>
      <div className="card-body">
        <div id="chart" className="line-chart-style bar-chart">
          <ReactApexChart
            options={chartData?.options}
            series={chartData?.series}
            type="bar"
            height={300}
          />
        </div>
      </div>
    </div>
  );
};

export default HighestSellingRoutesChart;
