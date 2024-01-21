import React from 'react';
import { RiFileExcel2Line } from 'react-icons/ri';
import { BsFiletypeCsv } from 'react-icons/bs';

const ExcelCsvDownloadIcon = ({ onDownloadHandler }) => {
  return (
    <div className="d-flex justify-content-center align-items-center gap-2">
      <div
        className="d-flex justify-content-center align-items-center rounded-1 bg-success action-btn-rounded"
        role="button"
        title="Excel Donwload"
        onClick={() => onDownloadHandler('excel')}>
        <RiFileExcel2Line className="fs-3 d-block text-white" />
      </div>
      <div
        className="d-flex justify-content-center align-items-center rounded-1 bg-success action-btn-rounded"
        role="button"
        title="CSV Donwload"
        onClick={() => onDownloadHandler('csv')}>
        <BsFiletypeCsv className="fs-3 d-block text-white" />
      </div>
    </div>
  );
};

export default ExcelCsvDownloadIcon;
