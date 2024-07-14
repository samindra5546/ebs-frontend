import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { primaryColorCode } from '../../../../utilities/colorCode';

const HighestSellingAirlinesChart = ({ cData }) => {
  const [chartData, setChartData] = useState({
    series: [
      {
        name: 'Airline',
        data: cData?.map((item = {}, idx) => item.sellingAmount)
      }
    ],
    options: {
      chart: {
        height: 350,
        type: 'area',
        toolbar: {
          show: false
        }
      },
      dataLabels: {
        enabled: false
      },

      stroke: {
        width: [4],
        colors: [primaryColorCode],
        curve: 'straight'
      },

      xaxis: {
        type: 'text',
        categories: cData?.map((item = {}, idx) => item.airlineName)
      },
      colors: [primaryColorCode],
      markers: {
        size: [6],
        strokeWidth: [4],
        strokeColors: [primaryColorCode],
        border: 0,
        colors: ['#fff'],
        hover: {
          size: 10
        }
      },
      yaxis: {
        title: {
          text: ''
        }
      }
    }
  });
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <h4 className="text-uppercase">
            Highest Selling <span className="text-primary">Airlines</span>
          </h4>
        </div>
      </div>
      <div className="card-body">
        <div id="chart" className="line-chart-style bar-chart">
          <ReactApexChart
            options={chartData?.options}
            series={chartData?.series}
            type="area"
            height={300}
          />
        </div>
      </div>
    </div>
  );
};

export default HighestSellingAirlinesChart;
