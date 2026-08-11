import { NextRequest, NextResponse } from "next/server";
import { generateDocxBuffer } from "@/lib/docx-generator";
import { saveReport, requireUser } from "@/lib/save-report";
import { ComputedReport } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const report = (await request.json()) as ComputedReport;

    await saveReport(report);

    const buffer = generateDocxBuffer(report);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="expense-report-${report.month}-${report.year}.docx"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "DOCX generation failed" },
      { status: 500 }
    );
  }
}
