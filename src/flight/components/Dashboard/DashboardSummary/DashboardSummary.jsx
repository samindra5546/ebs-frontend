import { FaSalesforce } from "react-icons/fa";
import { HiOutlineTicket } from "react-icons/hi";
import { LuFileWarning } from "react-icons/lu";
import { MdManageSearch } from "react-icons/md";
import { TbBrandBooking, TbTicketOff } from "react-icons/tb";

const DashboardSummary = ({ summaryData }) => {
  const arrSummaryData = [
    {
      id: 1,
      title: "Total Booking",
      price: summaryData?.totalBooking,
      bgcolor: "bg-primary",
      icon: <TbBrandBooking className="bg-white fs-1 rounded-circle p-1" />,
    },
    {
      id: 2,
      title: "Total Ticket",
      price: summaryData?.totalTickets,
      bgcolor: "bg-success",
      icon: <HiOutlineTicket className="bg-white fs-1 rounded-circle p-1" />,
    },
    {
      id: 3,
      title: "Total Sales",
      price: summaryData?.totalSales,
      bgcolor: "bg-warning",
      icon: <FaSalesforce className="bg-white fs-1 rounded-circle p-1" />,
    },
    {
      id: 4,
      title: "Total Search",
      price: summaryData?.totalSearchs,
      bgcolor: "bg-pink",
      icon: <MdManageSearch className="bg-white fs-1 rounded-circle p-1" />,
    },
    {
      id: 5,
      title: "Total Failed Booking",
      price: summaryData?.totalFaildBooking,
      bgcolor: "bg-secondary",
      icon: <LuFileWarning className="bg-white fs-1 rounded-circle p-1" />,
    },
    {
      id: 6,
      title: "Total Failed Ticket",
      price: summaryData?.totalFaildTickets,
      bgcolor: "bg-info",
      icon: <TbTicketOff className="bg-white fs-1 rounded-circle p-1" />,
    },
  ];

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
          {arrSummaryData?.map((item, ind) => (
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
