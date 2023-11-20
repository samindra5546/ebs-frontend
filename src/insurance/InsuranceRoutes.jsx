import { lazy } from "@loadable/component";
import InsuranceBookingSetup from "./pages/InsuranceBookingSetup";

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// -- Admin
const InsuranceSupplier = lazy(() => import("./pages/InsuranceSupplier"));

// -- Reservation
const InsuranceInquiryList = lazy(() => import("./pages/InsuranceInquiryList"));
const InsuranceInquiryRequestResponse = lazy(() =>
  import("./pages/InsuranceInquiryRequestResponse"),
);
const InsuranceInquiryCreation = lazy(() =>
  import("./pages/InsuranceInquiryCreation"),
);
const InsuranceBookings = lazy(() => import("./pages/InsuranceBookings"));
const InsuranceBookingInvoices = lazy(() =>
  import("./pages/InsuranceBookings/InsuranceBookingInvoices"),
);

//#endregion

const InsuranceRoutes = [
  {
    path: "insurance-supplier",
    element: <InsuranceSupplier />,
  },
  {
    path: "inquiry-list",
    element: <InsuranceInquiryList />,
  },
  {
    path: "inquiry-list/response/:inquiryId",
    element: <InsuranceInquiryRequestResponse />,
  },
  {
    path: "inquiry-creation",
    element: <InsuranceInquiryCreation />,
  },
  {
    path: "insurance-bookings/invoices/:bookingId",
    element: <InsuranceBookingInvoices />,
  },
  {
    path: "insurance-bookings",
    element: <InsuranceBookings />,
  },
  {
    path: "insurance-bookings/setup",
    element: <InsuranceBookingSetup />,
  },
  {
    path: "insurance-booking-setup",
    element: <InsuranceBookingSetup />,
  },
];

export default InsuranceRoutes;
