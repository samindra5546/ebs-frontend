import React, { Fragment, useState } from "react";
import { RiCheckboxCircleFill, RiCloseCircleFill } from "react-icons/ri";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import {
  formatDatewithMonth,
  formatDatewithTime,
} from "../../../utilities/dateFormatter";
import { API } from "../../api/endpoints";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CommonFilterFields from "../../components/common/CommonFilterFields";
import CommonTable from "../../components/common/CommonTable";
import CommonTooltip from "../../components/common/CommonTooltip";
import CreateDayOpenClose from "../../components/periodicalprocess/CreateDayOpenClose";
import useGET from "../../hooks/use-get.hook";
import useIsSearching from "../../hooks/useIsSearching";
import { BREADCRUMB_TEXT } from "../../utils/breadcrumbText";

const { PPROCESS_TITLE_TXT, DAYOC_TXT } = BREADCRUMB_TEXT.pprocess;

const headings = [
  {
    label: "Branch Name",
    className: "w-25",
    key: "branchName",
  },
  {
    label: "Transaction Date",
    className: "w-25",
    key: "transDate",
    render: (value) => {
      if (value) {
        return formatDatewithMonth(value);
      }
    },
  },
  {
    label: "Modified Date",
    className: "w-25",
    key: "modifiedDate",
    render: (value) => {
      if (value) {
        return formatDatewithTime(value);
      }
    },
  },
  {
    label: "Status",
    className: "w-20 text-center",
    key: "isDateOpened",
    render: (value) => {
      if (value === false) {
        return (
          <CommonTooltip text="Inactive" placement="top">
            <span className="text-white p-2 rounded">
              <RiCloseCircleFill className="text-danger fs-2" />
            </span>
          </CommonTooltip>
        );
      } else {
        return (
          <CommonTooltip text="Active" placement="top">
            <span className="text-white  p-2 rounded  ">
              <RiCheckboxCircleFill className="text-success fs-2" />
            </span>
          </CommonTooltip>
        );
      }
    },
  },
];

const searchFields = [
  {
    label: "Branch",
    name: "branchId",
    type: "dropdown",
    asyncOptionsUrl: API.Branchdropdownyear + "?isActive=true ",
    dataLabel: "name",
    dataValue: "id",
    placeholder: "Select Branch",
  },
];

const DayOpenClose = () => {
  const [searchValues, setSearchValues] = useState({});
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const fetchAllOpenandCloseDay = API.GetAllOpenCloseDate;

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    fetchAllOpenandCloseDay +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
    },
  );

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={DAYOC_TXT}
        motherMenu={PPROCESS_TITLE_TXT}
        pageContent={DAYOC_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title="Day Open and Closing"
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              addbtn={addbtn}
            />
            {/* <div className="card-header fs-3">Financial Report</div> */}
            {addbtn && <CreateDayOpenClose refetch={refetch} />}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}
            <div className="card-body">
              <CommonTable
                headings={headings}
                data={data?.data}
                isLoading={isLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default DayOpenClose;
