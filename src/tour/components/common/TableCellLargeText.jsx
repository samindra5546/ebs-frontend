import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const TableCellLargeText = ({ cellValue }) => {
  return (
    <>
      {cellValue?.length > 50 ? (
        <OverlayTrigger
          placement="top"
          overlay={
            <Tooltip placement="top" id="tooltip-top">
              {cellValue}
            </Tooltip>
          }>
          <span
            className="d-inline-block text-truncate"
            style={{
              maxWidth: '150px'
            }}>
            {cellValue}
          </span>
        </OverlayTrigger>
      ) : (
        <span
          style={{
            maxWidth: '150px'
          }}>
          {cellValue}
        </span>
      )}
    </>
  );
};

export default TableCellLargeText;
