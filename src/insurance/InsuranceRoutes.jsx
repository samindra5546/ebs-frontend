import { lazy } from "@loadable/component";
import BookingSetup from "./pages/Reservation/BookingSetup/BookingSetup";

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// -- Admin
const InsuranceSupplier = lazy(() => import("./pages/Admin/InsuranceSupplier"));

// -- Reservation
const InquiryList = lazy(() => import("./pages/Reservation/InquiryList"));
const InquiryRequestResponse = lazy(() =>
  import("./pages/Reservation/InquiryList/InquiryRequestResponse"),
);
const InquiryCreation = lazy(() =>
  import("./pages/Reservation/InquiryCreation"),
);
const Bookings = lazy(() => import("./pages/Reservation/Bookings"));
const BookingInvoices = lazy(() =>
  import("./pages/Reservation/Bookings/BookingInvoices"),
);

//#endregion

const InsuranceRoutes = [
  {
    path: "insurance-supplier",
    element: <InsuranceSupplier />,
  },
  {
    path: "inquiry-list",
    element: <InquiryList />,
  },
  {
    path: "inquiry-list/response/:inquiryId",
    element: <InquiryRequestResponse />,
  },
  {
    path: "inquiry-creation",
    element: <InquiryCreation />,
  },
  {
    path: "insurance-bookings/invoices/:bookingId",
    element: <BookingInvoices />,
  },
  {
    path: "insurance-bookings",
    element: <Bookings />,
  },
  {
    path: "insurance-booking-setup",
    element: <BookingSetup />,
  },
];

export default InsuranceRoutes;
