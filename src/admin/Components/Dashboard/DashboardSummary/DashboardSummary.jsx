import { TbBrandBooking, TbTicketOff } from "react-icons/tb";
import { HiOutlineTicket } from "react-icons/hi";
import { FaSalesforce } from "react-icons/fa";
import { MdManageSearch } from "react-icons/md";
import { LuFileWarning } from "react-icons/lu";

const widgetChart = [
  { id: 1, price: "$65,123", bgcolor: "bg-warning" },
  { id: 2, price: "$75,542", bgcolor: "bg-secondary" },
  { id: 3, price: "$40,742", bgcolor: "bg-pink" },
  { id: 4, price: "$71,321", bgcolor: "bg-primary" },
  { id: 5, price: "$75,321", bgcolor: "bg-secondary" },
  { id: 6, price: "$69,321", bgcolor: "bg-warning" },
];
const widgetChartTitle = [
  { id: 1, title: "Total Booking" },
  { id: 2, title: "Total Ticket" },
  { id: 3, title: "Total Sales" },
  { id: 4, title: "Total Search" },
  { id: 5, title: "Total Failed Booking" },
  { id: 6, title: "Total Failed Ticket" },
];
const widgetChartColor = [
  { id: 1, bgcolor: "bg-warning" },
  { id: 2, bgcolor: "bg-secondary" },
  { id: 3, bgcolor: "bg-success" },
  { id: 4, bgcolor: "bg-primary" },
  { id: 5, bgcolor: "bg-secondary" },
  { id: 6, bgcolor: "bg-success" },
];
const widgetChartIcon = [
  {
    id: 1,
    icon: <TbBrandBooking className="bg-white fs-1 rounded-circle p-1" />,
  },
  {
    id: 2,
    icon: <HiOutlineTicket className="bg-white fs-1 rounded-circle p-1" />,
  },
  {
    id: 3,
    icon: <FaSalesforce className="bg-white fs-1 rounded-circle p-1" />,
  },
  {
    id: 4,
    icon: <MdManageSearch className="bg-white fs-1 rounded-circle p-1" />,
  },
  {
    id: 5,
    icon: <LuFileWarning className="bg-white fs-1 rounded-circle p-1" />,
  },
  {
    id: 6,
    icon: <TbTicketOff className="bg-white fs-1 rounded-circle p-1" />,
  },
];

const newArrayList = widgetChart.map((item, ind) => {
  return {
    id: item.id,
    title: widgetChartTitle[ind].title,
    price: item.price,
    bgcolor: widgetChartColor[ind].bgcolor,
    icon: widgetChartIcon[ind].icon,
  };
});
const DashboardSummary = () => {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <h4 className="text-uppercase">
            Dashboard <span className="text-primary">Summary</span>
          </h4>
        </div>
      </div>
      <div className="card-body">
        <div className="row">
          {newArrayList.map((item, ind) => (
            <div className="col-xl-3 col-lg-6 col-sm-6" key={ind}>
              <div className={`card card-box ${item.bgcolor}`}>
                <div className="card-header border-0 ">
                  <div className="chart-num-days">
                    <p>{item.title}</p>
                    <h2 className="count-num text-white">{item.price}</h2>
                  </div>
                  <div>{item.icon}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardSummary;
