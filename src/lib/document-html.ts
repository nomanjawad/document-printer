import { ComputedReport, formatTaka } from "./types";

export function renderDocumentHtml(report: ComputedReport, baseUrl = ""): string {
  const mainRows = report.mainExpenses
    .map(
      (row, index) => `
      <tr>
        <td>${index + 1}.</td>
        <td>${escapeHtml(row.description)}</td>
        <td class="num">${formatTaka(row.amount)}</td>
      </tr>`
    )
    .join("");

  const groceryRows = report.groceryItems
    .map(
      (row) => `
      <tr>
        <td>${escapeHtml(row.date)}</td>
        <td>${escapeHtml(row.description)}</td>
        <td class="num">${formatTaka(row.amount)}</td>
      </tr>`
    )
    .join("");

  const emptyGroceryRows = Array.from({ length: Math.max(0, 10 - report.groceryItems.length) })
    .map(
      () => `
      <tr>
        <td>&nbsp;</td>
        <td>&nbsp;</td>
        <td>&nbsp;</td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    @page { size: A4; margin: 18mm 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 12pt;
      color: #000;
      margin: 0;
      padding: 0;
      line-height: 1.35;
    }
    .page { width: 100%; max-width: 210mm; margin: 0 auto; }
    .header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
    .header img.logo { width: 95px; height: auto; flex-shrink: 0; }
    .header-text { flex: 1; text-align: center; font-size: 11pt; line-height: 1.45; }
    .header-text .bismillah { font-size: 10pt; margin-bottom: 4px; }
    .header-text .title { font-size: 13pt; font-weight: bold; margin-bottom: 4px; }
    .doc-title { text-align: center; font-weight: bold; font-size: 13pt; margin: 14px 0 4px; text-decoration: underline; }
    .doc-subtitle { text-align: center; font-size: 12pt; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
    th, td { border: 1px solid #000; padding: 4px 6px; vertical-align: top; }
    th { font-weight: bold; text-align: center; }
    td.num, th.num { text-align: right; }
    .summary-row td { font-weight: bold; }
    .signature-block { margin-top: 28px; text-align: right; padding-right: 24px; }
    .signature-block img { width: 180px; height: auto; display: block; margin-left: auto; margin-bottom: 4px; }
    .signature-line { border-top: 1px solid #000; width: 180px; margin-left: auto; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <img class="logo" src="${baseUrl}/logo.png" alt="Logo" />
      <div class="header-text">
        <div class="bismillah">বিসমিল্লাহির রাহমানির রাহিম</div>
        <div class="title">মরহুম বীর মুক্তিযোদ্ধা সাদেকুল ইসলাম এতিমখানা ও হাফেজিয়া মাদ্রাসা এবং লিল্লাহ বোর্ডিং</div>
        <div>গ্রাম- গান্নারপাড়, ডাক+উপজেলা- গঙ্গাচড়া, জেলা- রংপুর।</div>
        <div>স্থাপিত- ২০-১০-২০১৫ইং</div>
        <div>রেজিঃ নং- রং/গঙ্গা/১২৩৪/২০২১ &nbsp; তারিখ- ১১-১১-২০২১ খ্রিঃ</div>
      </div>
    </div>

    <div class="doc-title">Statement of Monthly Expenses</div>
    <div class="doc-subtitle">For the month of ${escapeHtml(report.month)}</div>

    <table>
      <thead>
        <tr>
          <th style="width:12%">Sl No.</th>
          <th style="width:58%">Description</th>
          <th class="num" style="width:30%">Taka</th>
        </tr>
      </thead>
      <tbody>
        ${mainRows}
        <tr class="summary-row">
          <td></td>
          <td>Total</td>
          <td class="num">${formatTaka(report.total)}</td>
        </tr>
        <tr class="summary-row">
          <td></td>
          <td>Received Form Musnad</td>
          <td class="num">(${formatTaka(report.receivedFromMusnad)})</td>
        </tr>
        <tr class="summary-row">
          <td></td>
          <td>Due</td>
          <td class="num">${formatTaka(report.due)}</td>
        </tr>
      </tbody>
    </table>

    <table>
      <thead>
        <tr>
          <th style="width:22%">Date</th>
          <th style="width:48%">Description</th>
          <th class="num" style="width:30%">Taka</th>
        </tr>
      </thead>
      <tbody>
        ${groceryRows}
        ${emptyGroceryRows}
        <tr class="summary-row">
          <td></td>
          <td>Sub Total</td>
          <td class="num">${formatTaka(report.grocerySubTotal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="signature-block">
      <img src="${baseUrl}/signature.png" alt="Signature" />
      <div class="signature-line"></div>
      <div>Signature</div>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
