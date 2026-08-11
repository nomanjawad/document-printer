"use client";

import Image from "next/image";
import { ComputedReport, formatTaka } from "@/lib/types";

interface DocumentPreviewProps {
  report: ComputedReport;
}

export default function DocumentPreview({ report }: DocumentPreviewProps) {
  return (
    <div
      id="document-preview"
      className="bg-white text-black shadow-lg border border-gray-300 mx-auto w-full max-w-[210mm] min-h-[297mm] p-8 text-[12pt] leading-snug font-serif"
    >
      <div className="flex items-start gap-3 mb-3">
        <Image
          src="/logo.png"
          alt="Institution logo"
          width={95}
          height={95}
          className="shrink-0"
        />
        <div className="flex-1 text-center text-[11pt] leading-relaxed">
          <div className="text-[10pt] mb-1">বিসমিল্লাহির রাহমানির রাহিম</div>
          <div className="text-[13pt] font-bold mb-1">
            মরহুম বীর মুক্তিযোদ্ধা সাদেকুল ইসলাম এতিমখানা ও হাফেজিয়া মাদ্রাসা এবং লিল্লাহ
            বোর্ডিং
          </div>
          <div>গ্রাম- গান্নারপাড়, ডাক+উপজেলা- গঙ্গাচড়া, জেলা- রংপুর।</div>
          <div>স্থাপিত- ২০-১০-২০১৫ইং</div>
          <div>রেজিঃ নং- রং/গঙ্গা/১২৩৪/২০২১ &nbsp; তারিখ- ১১-১১-২০২১ খ্রিঃ</div>
        </div>
      </div>

      <h1 className="text-center font-bold text-[13pt] underline mt-4 mb-1">
        Statement of Monthly Expenses
      </h1>
      <p className="text-center mb-3">For the month of {report.month}</p>

      <table className="w-full border-collapse mb-2 text-[12pt]">
        <thead>
          <tr>
            <th className="border border-black p-1 w-[12%]">Sl No.</th>
            <th className="border border-black p-1">Description</th>
            <th className="border border-black p-1 w-[30%] text-right">Taka</th>
          </tr>
        </thead>
        <tbody>
          {report.mainExpenses.map((row, index) => (
            <tr key={row.id}>
              <td className="border border-black p-1">{index + 1}.</td>
              <td className="border border-black p-1">{row.description}</td>
              <td className="border border-black p-1 text-right">
                {formatTaka(row.amount)}
              </td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className="border border-black p-1"></td>
            <td className="border border-black p-1">Total</td>
            <td className="border border-black p-1 text-right">
              {formatTaka(report.total)}
            </td>
          </tr>
          <tr className="font-bold">
            <td className="border border-black p-1"></td>
            <td className="border border-black p-1">Received Form Musnad</td>
            <td className="border border-black p-1 text-right">
              ({formatTaka(report.receivedFromMusnad)})
            </td>
          </tr>
          <tr className="font-bold">
            <td className="border border-black p-1"></td>
            <td className="border border-black p-1">Due</td>
            <td className="border border-black p-1 text-right">
              {formatTaka(report.due)}
            </td>
          </tr>
        </tbody>
      </table>

      <table className="w-full border-collapse mb-2 text-[12pt]">
        <thead>
          <tr>
            <th className="border border-black p-1 w-[22%]">Date</th>
            <th className="border border-black p-1">Description</th>
            <th className="border border-black p-1 w-[30%] text-right">Taka</th>
          </tr>
        </thead>
        <tbody>
          {report.groceryItems.map((row) => (
            <tr key={row.id}>
              <td className="border border-black p-1">{row.date}</td>
              <td className="border border-black p-1">{row.description}</td>
              <td className="border border-black p-1 text-right">
                {formatTaka(row.amount)}
              </td>
            </tr>
          ))}
          {Array.from({ length: Math.max(0, 10 - report.groceryItems.length) }).map(
            (_, i) => (
              <tr key={`empty-${i}`}>
                <td className="border border-black p-1">&nbsp;</td>
                <td className="border border-black p-1">&nbsp;</td>
                <td className="border border-black p-1">&nbsp;</td>
              </tr>
            )
          )}
          <tr className="font-bold">
            <td className="border border-black p-1"></td>
            <td className="border border-black p-1">Sub Total</td>
            <td className="border border-black p-1 text-right">
              {formatTaka(report.grocerySubTotal)}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mt-8 text-right pr-6">
        <Image
          src="/signature.png"
          alt="Signature"
          width={180}
          height={80}
          className="ml-auto mb-1"
        />
        <div className="border-t border-black w-[180px] ml-auto mb-1"></div>
        <div>Signature</div>
      </div>
    </div>
  );
}
