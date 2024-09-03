class CommonComponentCode {
  static View = '0001';
  static Add = '0002';
  static Update = '0003';
  static Delete = '0004';
}

export class AdminComponentCode extends CommonComponentCode {}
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

export class GroupFareComponentCode extends CommonComponentCode {}

export class MeetAndGreetComponentCode extends CommonComponentCode {}

export class CrmComponentCode extends CommonComponentCode {}

export class TourComponentCode extends CommonComponentCode {}

export class VisaComponentCode extends CommonComponentCode {}

export class HotelComponentCode extends CommonComponentCode {}

export class AccountingComponentCode extends CommonComponentCode {
  static Add_Update = '0006';
  static Download = '0005';

  //CC-> fiscal year
  static RetainedGL = '1000';

  //OTA Integration
  static CRUD_Operation = '6001';
  static CRUD_VoucherType = '6002';
  static CRUD_VoucherType_Particular = '6003';
  static CRUD_COA_Particular = '6004';

  //PP-> fiscal year closing
  static GetPrePostingTransaction = '1100';
  static PrePostingForYearClosing = '2100';

  //Cheque Management-> cheque queue
  static Action = '3100';

  //voucher-> voucher entry list
  static VoucherPosting = '2200';
  static ExportAllTransactions = '5100';
  static ExportPostedTransactions = '5200';
}

export class RequisitionComponentCode extends CommonComponentCode {
  // Requisition-> dashboard
  static Approve = '3200';
  static ViewRequisition = '1200';

  // approve /send back/ reject
  static UpdateStatus = '3300';
  static SendForApproval = '3400';
}

