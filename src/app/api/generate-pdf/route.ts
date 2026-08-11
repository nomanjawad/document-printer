import { NextRequest, NextResponse } from "next/server";
import { renderDocumentHtml } from "@/lib/document-html";
import { saveReport, requireUser } from "@/lib/save-report";
import { ComputedReport } from "@/lib/types";

export const maxDuration = 60;

async function generatePdf(html: string): Promise<Buffer> {
  const isVercel = !!process.env.VERCEL;

  if (isVercel) {
    const chromium = (await import("@sparticuz/chromium-min")).default;
    const puppeteer = await import("puppeteer-core");

    const browser = await puppeteer.default.launch({
      args: chromium.args,
      defaultViewport: { width: 794, height: 1123 },
      executablePath: await chromium.executablePath(),
      headless: true,
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "load" });
      const pdf = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "18mm", right: "16mm", bottom: "18mm", left: "16mm" },
      });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }

  throw new Error(
    "PDF generation requires Vercel deployment or local Chrome. Use Download DOCX locally."
  );
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const report = (await request.json()) as ComputedReport;

    await saveReport(report);

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    const html = renderDocumentHtml(report, baseUrl);
    const pdfBuffer = await generatePdf(html);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="expense-report-${report.month}-${report.year}.pdf"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "PDF generation failed" },
      { status: 500 }
    );
  }
}
