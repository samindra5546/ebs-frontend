class CommonComponentCode {
  static View = '0001';
  static Add = '0002';
  static Update = '0003';
  static Delete = '0004';
}

export class AdminComponentCode extends CommonComponentCode {
  static HeroBannerStatusUpdate = '0005';
  static DownloadReport = '0006';
  static UserResetPassword = '0007';
  static B2CUserResetPassword = '0008';
  static B2CUserUpdateStatus = '0009';
  static B2CUserHistory = '0010';
  static GetApiKey = '0011'
}
export class FlightComponentCode extends CommonComponentCode {
  static ViewInvoiceRegistry = '1001';

  static EditEticket = '1002';
  static DownloadEticket = '1003';
  static MailEticket = '1004';
  static ApproveEticket = '1005';
  static EscalateEticket = '1006';
  static SplitEticket = '1007';

  static GenerateReIssueInvoice = '1008';
  static GenerateRefundInvoice = '1009';
  static GenerateCustomInvoice = '1010';

  static IssueInvoicePrint = '1011';
  static IssueInvoiceMail = '1012';

  static ReIssueInvoiceEdit = '1013';
  static ReIssueInvoicePrint = '1014';
  static ReIssueInvoiceMail = '1015';

  static RefundInvoiceEdit = '1016';
  static RefundInvoicePrint = '1017';
  static RefundInvoiceMail = '1018';

  static CustomInvoiceEdit = '1019';
  static CustomInvoicePrint = '1020';
  static CustomInvoiceMail = '1021';

  static MarkAsIssued = '1022';
  static MarkAsReIssued = '1023';
  static MarkAsRefunded = '1024';
  static MarkAsManualRefunded = '1025';
  static MarkAsCancelled = '1026';
  static MarkAsRejected = '1027';
}

export class GroupFareComponentCode extends CommonComponentCode {
  static SendInquiryEmail = '0005';
  static InquiryDeclined = '0006';
  static SearchInquiryInfo = '0007';
  static InquiryResponseEmailSend = '0008';
  static InquiryInfoUpdate = '0009';
  static BookingCancel = '0010';
  static SearchBookingInfo = '0011';
  static UpdateBookingInfo = '0012';
  static PaymentClaimAdd = '0013';
  static PaymentClaimAddEmail = '0014';
}

export class MeetAndGreetComponentCode extends CommonComponentCode {
  static SendInquiryEmail = '0005';
  static InquiryDeclined = '0006';
  static SearchInquiryInfo = '0007';
  static InquiryResponseEmailSend = '0008';
  static InquiryInfoUpdate = '0009';
  static BookingCancel = '0010';
  static SearchBookingInfo = '0011';
  static UpdateBookingInfo = '0012';
  static PaymentClaimAdd = '0013';
  static PaymentClaimAddEmail = '0014';
}

export class CrmComponentCode extends CommonComponentCode {}

export class TourComponentCode extends CommonComponentCode {}

export class VisaComponentCode extends CommonComponentCode {}

export class HotelComponentCode extends CommonComponentCode {}

export class AccountingComponentCode extends CommonComponentCode {}

export class RequisitionComponentCode extends CommonComponentCode {}
