export const MenuList = [
  //Dashboard
  {
    title: "Dashboard",
    classsChange: "mm-collapse",
    iconStyle: <i className="material-icons">grid_view</i>,
    content: [
      {
        title: "Dashboard",
        to: "",
      },
    ],
  },
  //Trading
  {
    title: "Security",
    classsChange: "mm-collapse",
    iconStyle: <i className="material-icons">security</i>,
    content: [
      {
        title: "Roles",
        to: "roles",
      },
      {
        title: "Module",
        to: "module",
      },
      {
        title: "Service",
        to: "service",
      },
      {
        title: "User",
        to: "users",
      },
      {
        title: "Menu",
        to: "role-wise-menu",
        content: [
          {
            title: "Roles",
            to: "roles",
          },
          {
            title: "Module",
            to: "module",
          },
          {
            title: "Service",
            to: "service",
          },
          {
            title: "User",
            to: "users",
          },
          {
            title: "Menu",
            to: "role-wise-menu",
          },
        ],
      },
    ],
  },
  // configuration
  {
    title: "Configuration",
    classsChange: "mm-collapse",
    iconStyle: <i className="material-icons">settings</i>,
    content: [
      {
        title: "Organization",
        to: "organization",
      },
      {
        title: "Company",
        to: "company",
      },
      {
        title: "Branch",
        to: "branch",
      },
    ],
  },
];
