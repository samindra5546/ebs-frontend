import FileSaver from 'file-saver';
import html2pdf from 'html2pdf.js';

const PDF_OPTIONS = {
  margin: [10, -3, 0, 0],
  image: { type: 'jpeg', quality: 0.9 },
  html2canvas: { scale: 4, letterRendering: true },
  jsPDF: {
    unit: 'pt',
    format: 'a4',
    orientation: 'portrait'
  },
  pagebreak: {
    avoid: '.break-avoid'
  }
};

export const exportPdfToBase64Async = async (printRef = null) => {
  if (!printRef?.current) return;

  const element = printRef?.current;

  // New Promise-based usage:
  const pdf = await html2pdf()
    .set(PDF_OPTIONS)
    .from(element)
    .outputPdf('datauristring');

  return pdf.replace(
    /^data:application\/pdf;filename=generated.pdf;base64,/,
    ''
  );
};

export const exportPdfAndSaveAsync = async (printRef = null, fileName) => {
  if (!printRef?.current) return;

  const element = printRef?.current;

  await html2pdf()
    .set({
      ...PDF_OPTIONS,
      filename: fileName ?? 'FastTrip_Document',
      marginTop: 10
    })
    .from(element)
    .toPdf()
    .save();
};
export const exportPdfAndSaveAsync2 = async (
  printRef = null,
  anotherRef = null,
  fileName
) => {
  if (!printRef?.current) return;

  const element1 = printRef?.current;
  const element2 = anotherRef?.current;

  await html2pdf()
    .set({
      ...PDF_OPTIONS,
      filename: fileName ?? 'FastTrip_Document',
      marginTop: 10
    })
    .from(element1)
    .toPdf()
    .get('pdf')
    .then(function (pdf) {
      pdf.addPage();
    })
    .from(element2)
    .toContainer()
    .toCanvas()
    .toPdf()
    .save();
};

export const exportPdfFile = async (printRef = null, fileName) => {
  if (!printRef?.current) return;

  const element = printRef?.current;

  const pdf = await html2pdf().set(PDF_OPTIONS).from(element).outputPdf('blob');
  return pdf;
};
