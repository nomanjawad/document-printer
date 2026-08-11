import fs from "fs";
import path from "path";
import PizZip from "pizzip";
import { ComputedReport, formatTaka } from "./types";

const TEMPLATE_PATH = path.join(
  process.cwd(),
  "template",
  "Morhum Bir Muktijodha Sadequl Islam Atimkhana.docx"
);

function setCellTexts(rowXml: string, values: string[]): string {
  let index = 0;
  return rowXml.replace(/<w:t[^>]*>([^<]*)<\/w:t>/g, (match, text) => {
    if (index < values.length && text.trim() !== "") {
      const val = values[index];
      index += 1;
      return match.replace(text, val);
    }
    if (index < values.length && text.trim() === "" && values[index]) {
      const val = values[index];
      index += 1;
      return match.replace(">", `>${val}<`).replace("<></w:t>", `<>${val}</w:t>`);
    }
    return match;
  });
}

function replaceRowBlock(xml: string, rowIndex: number, values: string[]): string {
  const rows = [...xml.matchAll(/<w:tr[\s\S]*?<\/w:tr>/g)].map((m) => m[0]);
  if (rowIndex >= rows.length) return xml;

  const oldRow = rows[rowIndex];
  const newRow = setCellTexts(oldRow, values);
  return xml.replace(oldRow, newRow);
}

export function generateDocxBuffer(report: ComputedReport): Buffer {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error("DOCX template not found in template/ folder.");
  }

  const content = fs.readFileSync(TEMPLATE_PATH, "binary");
  const zip = new PizZip(content);
  const xml = zip.file("word/document.xml")?.asText();

  if (!xml) {
    throw new Error("Invalid DOCX template.");
  }

  let documentXml: string = xml;

  documentXml = documentXml.replace(/For the month of May/g, `For the month of ${report.month}`);

  // Table 1: rows 2-7 are expense rows (0-indexed row 1-6 after header)
  report.mainExpenses.forEach((row, i) => {
    documentXml = replaceRowBlock(documentXml, 1 + i, [
      `${i + 1}.`,
      row.description,
      formatTaka(row.amount),
    ]);
  });

  const table1SummaryStart = 1 + report.mainExpenses.length;
  documentXml = replaceRowBlock(documentXml, table1SummaryStart, ["", "Total", formatTaka(report.total)]);
  documentXml = replaceRowBlock(documentXml, table1SummaryStart + 1, [
    "",
    "Received Form Musnad",
    `(${formatTaka(report.receivedFromMusnad)})`,
  ]);
  documentXml = replaceRowBlock(documentXml, table1SummaryStart + 2, ["", "Due", formatTaka(report.due)]);

  const allRows = [...documentXml.matchAll(/<w:tr[\s\S]*?<\/w:tr>/g)].map((m) => m[0]);
  const table2HeaderIdx = allRows.findIndex((r) => r.includes("Date") && r.includes("Description"));
  if (table2HeaderIdx !== -1) {
    report.groceryItems.forEach((row, i) => {
      const rowIdx = table2HeaderIdx + 1 + i;
      if (rowIdx < allRows.length) {
        const oldRow = allRows[rowIdx];
        const newRow = setCellTexts(oldRow, [
          row.date,
          row.description,
          formatTaka(row.amount),
        ]);
        documentXml = documentXml.replace(oldRow, newRow);
      }
    });

    const subTotalIdx = allRows.findIndex((r) => r.includes("Sub Total"));
    if (subTotalIdx !== -1) {
      const oldRow = allRows[subTotalIdx];
      const newRow = setCellTexts(oldRow, ["", "Sub Total", formatTaka(report.grocerySubTotal)]);
      documentXml = documentXml.replace(oldRow, newRow);
    }
  }

  zip.file("word/document.xml", documentXml);
  return zip.generate({ type: "nodebuffer" });
}
