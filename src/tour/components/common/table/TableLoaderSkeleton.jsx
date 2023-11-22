import { useMemo } from "react";

const TableLoaderSkeleton = ({ rowCount = 10 }) => {
    const tablePlaceholder = useMemo(
      () => (
        <tbody>
          {new Array(parseInt(rowCount, 10)).fill(null).map((_, index) => (
            <tr key={index}>
              <td colSpan={99} className="placeholder-glow">
                <div className="placeholder placeholder-table bg-light w-100" />
              </td>
            </tr>
          ))}
        </tbody>
      ),
      [rowCount],
    );
  
    return tablePlaceholder;
  };

  export default TableLoaderSkeleton;