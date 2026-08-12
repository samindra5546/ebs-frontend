export const DataTable = ({ title, headers, data }) => (
  <div className="table-responsive">
    {title && (
      <div className="my-1 mt-4 passenger-info-header">
        <p className="m-0">{title}</p>
      </div>
    )}
    <table className="table table-borderless table-information">
      <tbody>
        <tr className="title">
          {headers.map((header, index) => (
            <th key={index + 1}>{header}</th>
          ))}
        </tr>
      </tbody>
      <tbody>
        <tr className="data">
          {data?.map((item, index) => (
            <td key={index + 1}>{item}</td>
          ))}
        </tr>
      </tbody>
    </table>
  </div>
);
