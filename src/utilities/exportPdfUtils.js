import html2pdf from "html2pdf.js";

const PDF_OPTIONS = {
  margin: [10, -3, 0, 0],
  image: { type: "jpeg", quality: 0.98 },
  // html2canvas: { scale: 4, letterRendering: true },
  html2canvas: { dpi: 192, letterRendering: true },
  jsPDF: {
    unit: "pt",
    format: "a4",
    orientation: "portrait",
  },
  pagebreak: {
    avoid: ".break-avoid",
    mode: ["avoid-all", "css", "legacy"],
    before: ".beforeClass",
    after: ["#after1", "#after2", ".afterClass"],
  },
};

export const exportPdfToBase64Async = async (printRef = null) => {
  if (!printRef?.current) return;

  const element = printRef?.current;

  // New Promise-based usage:
  const pdf = await html2pdf()
    .set(PDF_OPTIONS)
    .from(element)
    .outputPdf("datauristring");

  return pdf.replace(
    /^data:application\/pdf;filename=generated.pdf;base64,/,
    "",
  );
};

export const exportPdfAndSaveAsync = async (printRef = null, fileName) => {
  if (!printRef?.current) return;

  const element = printRef?.current;

  await html2pdf()
    .set({ ...PDF_OPTIONS, filename: fileName ?? "FastTrip_Document" })
    .from(element)
    .toPdf()
    .save();
};
