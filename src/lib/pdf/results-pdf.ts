import PDFDocument from "pdfkit";

export interface ResultPdfRow {
  subject: string;
  firstTest?: number | null;
  midTermTest?: number | null;
  project?: number | null;
  examScore?: number | null;
  score: number;
  grade?: string;
  remark?: string;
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

    doc.font("Helvetica-Bold").text("Subject", 40, doc.y, { width: 140 });
    doc.text("1st", 190, doc.y - 14, { width: 40, align: "right" });
    doc.text("Mid", 235, doc.y - 14, { width: 40, align: "right" });
    doc.text("Proj", 280, doc.y - 14, { width: 40, align: "right" });
    doc.text("Exam", 325, doc.y - 14, { width: 45, align: "right" });
    doc.text("Total", 380, doc.y - 14, { width: 45, align: "right" });
    doc.text("Grade", 430, doc.y - 14, { width: 45, align: "right" });
    doc.text("Remark", 480, doc.y - 14, { width: 70, align: "right" });
    doc.moveDown(0.3);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);

    doc.font("Helvetica");
    let total = 0;
    payload.rows.forEach((row) => {
      total += row.score;
      doc.text(row.subject, 40, doc.y, { width: 140 });
      doc.text(row.firstTest !== null && row.firstTest !== undefined ? row.firstTest.toFixed(2) : "-", 190, doc.y - 14, { width: 40, align: "right" });
      doc.text(row.midTermTest !== null && row.midTermTest !== undefined ? row.midTermTest.toFixed(2) : "-", 235, doc.y - 14, { width: 40, align: "right" });
      doc.text(row.project !== null && row.project !== undefined ? row.project.toFixed(2) : "-", 280, doc.y - 14, { width: 40, align: "right" });
      doc.text(row.examScore !== null && row.examScore !== undefined ? row.examScore.toFixed(2) : "-", 325, doc.y - 14, { width: 45, align: "right" });
      doc.text(row.score.toFixed(2), 380, doc.y - 14, { width: 45, align: "right" });
      doc.text(row.grade ?? "-", 430, doc.y - 14, { width: 45, align: "right" });
      doc.text(row.remark ?? "-", 480, doc.y - 14, { width: 70, align: "right" });
      doc.moveDown(0.6);
    });

    doc.moveDown();
    const average = payload.rows.length ? total / payload.rows.length : 0;
    doc.font("Helvetica-Bold").text(`Total: ${total.toFixed(2)}`);
    doc.text(`Average: ${average.toFixed(2)}`);

    doc.end();
  });
}
