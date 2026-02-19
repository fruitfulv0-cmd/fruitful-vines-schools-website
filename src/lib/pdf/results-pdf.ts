import PDFDocument from "pdfkit";

export interface ResultPdfRow {
  subject: string;
  score: number;
}

export interface ResultPdfPayload {
  schoolName: string;
  studentName: string;
  className: string;
  sessionName: string;
  termName: string;
  generatedAt: Date;
  rows: ResultPdfRow[];
}

export async function generateResultPdf(payload: ResultPdfPayload): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Logo placeholder box for predictable layout even when a logo asset is unavailable.
    doc.rect(40, 36, 64, 46).lineWidth(1).strokeColor("#999").stroke();
    doc.fontSize(9).fillColor("#666").text("LOGO", 58, 56);
    doc.fillColor("#000");

    doc.fontSize(18).text(payload.schoolName, 120, 44, { align: "left" });
    doc.moveDown(1.2);
    doc.fontSize(14).text("Student Result Slip", { align: "center" });
    doc.moveDown();

    doc.fontSize(11);
    doc.text(`Student: ${payload.studentName}`);
    doc.text(`Class: ${payload.className}`);
    doc.text(`Session: ${payload.sessionName}`);
    doc.text(`Term: ${payload.termName}`);
    doc.text(`Generated: ${payload.generatedAt.toLocaleString()}`);
    doc.moveDown();

    doc.font("Helvetica-Bold").text("Subject", 40, doc.y, { width: 350 });
    doc.text("Score", 420, doc.y - 14, { width: 100, align: "right" });
    doc.moveDown(0.3);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);

    doc.font("Helvetica");
    let total = 0;
    payload.rows.forEach((row) => {
      total += row.score;
      doc.text(row.subject, 40, doc.y, { width: 350 });
      doc.text(row.score.toFixed(2), 420, doc.y - 14, { width: 100, align: "right" });
      doc.moveDown(0.6);
    });

    doc.moveDown();
    const average = payload.rows.length ? total / payload.rows.length : 0;
    doc.font("Helvetica-Bold").text(`Total: ${total.toFixed(2)}`);
    doc.text(`Average: ${average.toFixed(2)}`);

    doc.end();
  });
}
