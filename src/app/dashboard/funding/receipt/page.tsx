
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Download,
  Printer,
  ArrowLeft,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ReceiptData = {
  userName?: string;
  name?: string;
  amount?: number;
  currency?: string;
  paymentStatus?: string;
  stripeSessionId?: string;
  sessionId?: string;
  paymentIntentId?: string;
  transactionId?: string;
  createdAt?: string;
  paidAt?: string;
  paymentDate?: string;
};

export default function FundingReceiptPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchReceipt = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const sessionId = params.get("session_id");

        if (!sessionId) {
          throw new Error("Transaction session ID was not found.");
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please log in to view your receipt.");
        }

        const response = await fetch(
          `${API_URL}/api/funding/receipt/${encodeURIComponent(sessionId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || "Unable to retrieve your payment receipt."
          );
        }

        const data =
          result.data?.receipt ||
          result.data?.funding ||
          result.data;

        if (!data || data.paymentStatus !== "successful") {
          throw new Error(
            "A verified successful payment receipt is not available."
          );
        }

        if (isMounted) {
          setReceipt({
            ...data,
            stripeSessionId:
              data.stripeSessionId || data.sessionId || sessionId,
          });
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your receipt."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void fetchReceipt();

    return () => {
      isMounted = false;
    };
  }, []);

  const amount = Number(receipt?.amount || 0);

  const transactionId =
    receipt?.paymentIntentId ||
    receipt?.transactionId ||
    receipt?.stripeSessionId ||
    "N/A";

  const paymentDate =
    receipt?.paidAt ||
    receipt?.paymentDate ||
    receipt?.createdAt;

  const formattedDate = paymentDate
    ? new Date(paymentDate).toLocaleString("en-BD", {
        dateStyle: "long",
        timeStyle: "short",
      })
    : "Not available";

  const handleDownloadPDF = async () => {
    if (!receipt) return;

    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF();

      pdf.setFillColor(35, 12, 25);
      pdf.rect(0, 0, 210, 45, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.text("BloodLink", 20, 22);

      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.text("Payment Receipt", 20, 32);

      pdf.setTextColor(30, 30, 30);
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.text("Payment Successful", 20, 65);

      pdf.setDrawColor(220, 220, 220);
      pdf.line(20, 73, 190, 73);

      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");

      const rows = [
        ["Donor Name", receipt.userName || receipt.name || "N/A"],
        ["Amount", `${receipt.currency || "BDT"} ${amount.toLocaleString("en-BD")}`],
        ["Payment Status", "Successful"],
        ["Payment Method", "Stripe"],
        ["Payment Date", formattedDate],
        ["Transaction ID", transactionId],
        ["Stripe Session ID", receipt.stripeSessionId || "N/A"],
      ];

      let y = 90;

      rows.forEach(([label, value]) => {
        pdf.setFont("helvetica", "bold");
        pdf.text(label, 20, y);

        pdf.setFont("helvetica", "normal");

        const lines = pdf.splitTextToSize(String(value), 105);
        pdf.text(lines, 85, y);

        y += Math.max(12, lines.length * 6);
      });

      pdf.setDrawColor(220, 220, 220);
      pdf.line(20, y + 5, 190, y + 5);

      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(
        "Thank you for supporting BloodLink.",
        20,
        y + 18
      );
      pdf.text(
        "Every Drop of Blood Can Save a Life.",
        20,
        y + 25
      );

      pdf.save(`BloodLink-Receipt-${receipt.stripeSessionId || "payment"}.pdf`);
    } catch (err) {
      console.error("PDF download error:", err);
      setError("Unable to download the PDF receipt. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#160910] px-4 text-white">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-rose-400" />
          <p className="mt-4 text-white/60">
            Loading verified payment receipt...
          </p>
        </div>
      </main>
    );
  }

  if (error || !receipt) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#160910] px-4 text-white">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/6 p-8 text-center backdrop-blur-xl">
          <AlertCircle className="mx-auto h-14 w-14 text-amber-400" />
          <h1 className="mt-5 text-2xl font-bold">
            Receipt Unavailable
          </h1>
          <p className="mt-3 text-sm leading-7 text-white/60">
            {error || "We could not find a verified payment receipt."}
          </p>

          <Link
            href="/dashboard/funding"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 font-semibold hover:bg-rose-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Funding
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#160910] px-4 py-12 text-white">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="relative w-full max-w-2xl">
        <div
          id="payment-receipt"
          className="rounded-3xl border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10 print:border-0 print:bg-white print:p-8 print:text-black print:shadow-none"
        >
          <div className="flex items-center justify-center gap-2">
            <Heart className="h-7 w-7 fill-rose-500 text-rose-500 print:text-rose-600" />
            <span className="text-2xl font-bold tracking-tight print:text-black">
              Blood<span className="text-rose-400 print:text-rose-600">Link</span>
            </span>
          </div>

          <div className="mt-8 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400 print:text-emerald-600" />

            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 print:text-emerald-700">
              Payment Verified
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl print:text-black">
              Payment Receipt
            </h1>

            <p className="mt-2 text-sm text-white/50 print:text-gray-600">
              Thank you for supporting BloodLink.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-6 text-center print:border-gray-200 print:bg-gray-50">
            <p className="text-sm text-white/60 print:text-gray-600">
              Total Contribution
            </p>
            <p className="mt-2 text-3xl font-bold text-rose-300 print:text-rose-700">
              {receipt.currency || "BDT"} {amount.toLocaleString("en-BD")}
            </p>
          </div>

          <div className="mt-7 space-y-5">
            <div className="flex justify-between gap-4 border-b border-white/10 pb-4 print:border-gray-200">
              <span className="text-sm text-white/50 print:text-gray-600">
                Donor Name
              </span>
              <span className="text-right text-sm font-semibold">
                {receipt.userName || receipt.name || "N/A"}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-white/10 pb-4 print:border-gray-200">
              <span className="text-sm text-white/50 print:text-gray-600">
                Transaction ID
              </span>
              <span className="max-w-[65%] break-all text-right text-xs font-medium">
                {transactionId}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-white/10 pb-4 print:border-gray-200">
              <span className="text-sm text-white/50 print:text-gray-600">
                Stripe Session ID
              </span>
              <span className="max-w-[65%] break-all text-right text-xs font-medium">
                {receipt.stripeSessionId || "N/A"}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-white/10 pb-4 print:border-gray-200">
              <span className="text-sm text-white/50 print:text-gray-600">
                Payment Date
              </span>
              <span className="text-right text-sm font-medium">
                {formattedDate}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-b border-white/10 pb-4 print:border-gray-200">
              <span className="text-sm text-white/50 print:text-gray-600">
                Payment Method
              </span>
              <span className="text-sm font-medium">Stripe</span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-white/50 print:text-gray-600">
                Payment Status
              </span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400 print:text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Successful
              </span>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-white/10 bg-black/10 p-4 text-center print:border-gray-200 print:bg-gray-50">
            <p className="text-xs leading-6 text-white/50 print:text-gray-600">
              Your generous contribution directly supports BloodLink&apos;s
              platform, development, and operations. Thank you for helping
              us connect blood donors with people in need.
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-white/30 print:text-gray-500">
            BloodLink — Every Drop of Blood Can Save a Life.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 print:hidden">
          <button
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-3.5 font-semibold transition hover:bg-white/15"
          >
            <Printer className="h-5 w-5" />
            Print Receipt
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 font-semibold transition hover:bg-rose-500"
          >
            <Download className="h-5 w-5" />
            Download PDF
          </button>
        </div>

        <div className="mt-5 text-center print:hidden">
          <Link
            href="/dashboard/funding"
            className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Funding
          </Link>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }

          @page {
            size: A4;
            margin: 15mm;
          }
        }
      `}</style>
    </main>
  );
}
