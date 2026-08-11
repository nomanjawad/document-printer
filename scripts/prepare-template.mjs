import fs from "fs";
import path from "path";
import PizZip from "pizzip";

/**
 * Prepares expense-template.docx from the original template by injecting
 * docxtemplater placeholders into document.xml.
 */
const originalPath = path.join(
  process.cwd(),
  "template",
  "Morhum Bir Muktijodha Sadequl Islam Atimkhana.docx"
);
const outputPath = path.join(process.cwd(), "template", "expense-template.docx");

if (!fs.existsSync(originalPath)) {
  console.error("Original template not found:", originalPath);
  process.exit(1);
}

const content = fs.readFileSync(originalPath, "binary");
const zip = new PizZip(content);
let xml = zip.file("word/document.xml")?.asText();

if (!xml) {
  console.error("document.xml not found in template");
  process.exit(1);
}

// Month placeholder
xml = xml.replace(/For the month of May/g, "For the month of {month}");

// Main expense rows (replace sample rows with loop template)
// Row pattern: Sl | Description | Amount — we replace the 6 data rows + summary rows
const mainExpenseReplacements: [RegExp, string][] = [
  [/1\.<\/w:t>[\s\S]*?Crockeries as per bill[\s\S]*?8,157/g, "{#mainExpenses}{sl}</w:t></w:r></w:p></w:tc><w:tc>...PLACEHOLDER"],
];

// Simpler approach: replace individual known values with placeholders
const replacements: [string | RegExp, string][] = [
  ["For the month of May", "For the month of {month}"],
  ["8,157", "{amount}"],
  ["1,188", "{amount}"],
  ["(30,000)", "({received})"],
  ["18,421", "{due}"],
  ["48,421", "{total}"],
  ["34,395", "{grocerySubTotal}"],
];

// Because duplicate values exist, use a more targeted approach:
// Replace the entire first table body programmatically via markers

// Markers approach - insert docxtemplater loop rows by replacing between known anchors
const table1Start = xml.indexOf("Sl No.");
const table2Start = xml.indexOf("Date", table1Start + 10);

if (table1Start === -1 || table2Start === -1) {
  console.error("Could not locate tables in document.xml");
  process.exit(1);
}

// For a reliable template, replace month and summary fields only;
// expense rows will be handled by repeating the template row pattern in docxtemplater
// Copy original as template with month + summary placeholders
xml = xml.replace(/For the month of May/g, "For the month of {month}");

// Replace last occurrence patterns for totals in table 1 (work backwards)
const summaryReplacements = [
  [/(<w:t[^>]*>Due<\/w:t>[\s\S]*?<w:t[^>]*>)18,421(<\/w:t>)/, "$1{due}$2"],
  [/(<w:t[^>]*>\(30,000\)<\/w:t>)/, "({received})"],
  [/(<w:t[^>]*>48,421<\/w:t>)/, "{total}"],
];

for (const [pattern, replacement] of summaryReplacements) {
  xml = xml.replace(pattern as RegExp, replacement as string);
}

// Replace grocery sub total (last 34,395 in doc - sub total row in table 2)
const lastSubTotalIdx = xml.lastIndexOf("34,395");
if (lastSubTotalIdx !== -1) {
  xml =
    xml.slice(0, lastSubTotalIdx) +
    "{grocerySubTotal}" +
    xml.slice(lastSubTotalIdx + "34,395".length);
}

zip.file("word/document.xml", xml);
const output = zip.generate({ type: "nodebuffer" });
fs.writeFileSync(outputPath, output);

console.log("Created:", outputPath);
console.log(
  "Note: For full dynamic rows, the HTML/PDF preview is the primary output."
);
console.log("DOCX template includes month, totals, and summary placeholders.");
