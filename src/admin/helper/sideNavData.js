import { AiFillCalculator, AiFillSetting } from "react-icons/ai";
import {
  FaAppStoreIos,
  FaCalendarAlt,
  FaClipboardList,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";
import { HiDocument } from "react-icons/hi";
import { ImLibrary } from "react-icons/im";
import { IoMdMail } from "react-icons/io";
import { MdDashboard } from "react-icons/md";
import { RiFileListLine, RiFileSettingsFill, RiTimeFill } from "react-icons/ri";

export const navLinks = [
  {
    modulePath: "/dashboard",
    name: "Dashboard",
    icon: MdDashboard,
  },
  {
    name: "Calendar",
    icon: FaCalendarAlt,
    children: [
      {
        modulePath: "/dashboard/holiday-list",
        name: "Holiday List",
      },
      {
        modulePath: "/dashboard/events",
        name: "Events",
      },
      {
        modulePath: "/dashboard/meetings",
        name: "Meetings",
      },
      // {
      //   modulePath: "/dashboard/event-type",
      //   name: "Event Type",
      // },
      {
        modulePath: "/dashboard/exam-routine",
        name: "Exams",
      },
    ],
  },
  {
    modulePath: "/dashboard/all-notice",
    name: "Noticeboard",
    icon: FaClipboardList,
  },
  {
    name: "Time table",
    icon: RiTimeFill,
    children: [
      {
        modulePath: "/dashboard/students-routine",
        name: "Students Routine",
      },
      {
        modulePath: "/dashboard/teachers-routine",
        name: "Teachers Routine",
      },
    ],
  },
  {
    name: "Manage Result",
    icon: RiFileSettingsFill,
    children: [
      {
        modulePath: "/dashboard/all-result",
        name: "All Result",
      },
      {
        modulePath: "/dashboard/create-result",
        name: "Create Result",
      },
    ],
  },
  {
    modulePath: "/dashboard/live-class",
    name: "Manage Live Class",
    icon: RiFileListLine,
  },
  {
    name: "All Attendance",
    icon: FaClipboardList,
    children: [
      {
        modulePath: "/dashboard/class-attendance",
        name: "Class Attendance",
      },
      {
        modulePath: "/dashboard/exam-attendance",
        name: "Exam Attendance",
      },
      {
        modulePath: "/dashboard/teacher-attendance",
        name: "Teacher Attendance",
      },
      {
        modulePath: "/dashboard/staff-attendance",
        name: "Staff Attendance",
      },
    ],
  },
  {
    modulePath: "/dashboard/student-create-form",
    name: "Admission",
    icon: FaUserPlus,
  },
  {
    name: "Applications",
    icon: FaAppStoreIos,
    children: [
      {
        modulePath: "/dashboard/applications",
        name: "Applications List",
      },
      {
        modulePath: "/dashboard/application-student",
        name: "Student Application",
      },
      {
        modulePath: "/dashboard/application-teacher",
        name: "Teacher Application",
      },
      {
        modulePath: "/dashboard/application-staff",
        name: "Staff Application",
      },
    ],
  },
  {
    name: "Document Generate",
    icon: HiDocument,
    children: [
      {
        modulePath: "/dashboard/generate-id",
        name: "Generate ID",
      },
      {
        modulePath: "/dashboard/teacher-create-form",
        name: "Create Teachers ID",
      },
      {
        modulePath: "/dashboard/staff-create-form",
        name: "Create Staff ID",
      },
    ],
  },
  {
    name: "Communication",
    icon: IoMdMail,
    children: [
      {
        modulePath: "/dashboard/manage-sms",
        name: "Manage SMS",
      },
      {
        modulePath: "/dashboard/manage-email",
        name: "Manage Email",
      },
    ],
  },
  {
    name: "User Panel",
    icon: FaUsers,
    children: [
      {
        modulePath: "/dashboard/all-students",
        name: "Student",
      },
      {
        modulePath: "/dashboard/all-teachers",
        name: "Teachers",
      },
      {
        modulePath: "/dashboard/all-staff",
        name: "Staff",
      },
    ],
  },
  {
    name: "Manage Library",
    icon: ImLibrary,
    children: [
      {
        modulePath: "/dashboard/book-list",
        name: "Book List",
      },
      {
        modulePath: "/dashboard/book-register-users",
        name: "Register Users",
      },
      {
        modulePath: "/dashboard/archive-book-list",
        name: "Archive Book",
      },
    ],
  },
  {
    name: "Accounts",
    icon: AiFillCalculator,
    children: [
      {
        modulePath: "/dashboard/create-fees",
        name: "Create Fees",
      },
      {
        modulePath: "/dashboard/fees-collections",
        name: "Fees Collections",
      },
      {
        modulePath: "/dashboard/manage-waver",
        name: "Manage Waver",
      },
      {
        modulePath: "/dashboard/income",
        name: "Income",
      },
      {
        modulePath: "/dashboard/expense",
        name: "Expense",
      },
      {
        modulePath: "/dashboard/statement",
        name: "Statement",
      },
      {
        modulePath: "/dashboard/manage-salary",
        name: "Manage Salary",
      },
    ],
  },
  {
    name: "Settings",
    icon: AiFillSetting,
    children: [
      {
        modulePath: "/dashboard/access-management",
        name: "Access Manage",
      },
      {
        modulePath: "/dashboard/individual-access",
        name: "Individual Access",
      },
      {
        modulePath: "/dashboard/school-information",
        name: "School Information",
      },
     
      {
        modulePath: "/dashboard/sms-configuration",
        name: "SMS Configuration",
      },
     
      {
        modulePath: "/dashboard/manage-admin",
        name: "Manage Admin",
      },
      {
        modulePath: "/dashboard/security",
        name: "Security",
      },
    ],
  },
];
