// A one-page PDF with a title and a line of text, so the seeded files open like real ones.
export function createSamplePdf(title: string, detail: string): Uint8Array<ArrayBuffer> {
  const escapeText = (text: string) => text.replace(/[\\()]/g, "\\$&");
  const content = [
    "BT",
    "/F1 22 Tf 60 760 Td",
    `(${escapeText(title)}) Tj`,
    "/F1 13 Tf 0 -34 Td",
    `(${escapeText(detail)}) Tj`,
    "0 -22 Td",
    "(Sample document made for the HIS demo. Not a real medical record.) Tj",
    "ET",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const tableStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${tableStart}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
