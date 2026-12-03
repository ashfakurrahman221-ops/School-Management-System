"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { FeeInvoice, FeeHead, Section, FeePayment } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatBDT, formatDate, getStatusBadgeClass } from "@/lib/utils";
import { CreditCard, Plus, Search, Receipt, CheckCircle, Printer, AlertCircle } from "lucide-react";

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState<"invoices" | "batch" | "heads" | "payments">("invoices");
  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [feeHeads, setFeeHeads] = useState<FeeHead[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  // Record Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false);
  const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);
  const [payAmount, setPayAmount] = useState<string>("");
  const [payMethod, setPayMethod] = useState<string>("BKASH");
  const [trxId, setTrxId] = useState<string>("");
  const [payError, setPayError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState<boolean>(false);

  // Money Receipt Modal
  const [receiptData, setReceiptData] = useState<FeeInvoice | null>(null);
  const [receiptOpen, setReceiptOpen] = useState<boolean>(false);

  // Batch Generation State
  const [batchData, setBatchData] = useState({
    section_id: "",
    fee_head_id: "",
    title: "January 2026 Tuition Fee",
    month: 1,
    year: 2026,
    amount: "1200.00",
    due_date: "2026-01-20",
  });
  const [batchSuccess, setBatchSuccess] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      let invUrl = "/finance/invoices/?";
      if (search) invUrl += `search=${encodeURIComponent(search)}&`;
      if (statusFilter) invUrl += `status=${statusFilter}&`;

      const [invRes, headRes, secRes, payRes] = await Promise.all([
        api.get(invUrl),
        api.get("/finance/fee-heads/"),
        api.get("/academics/sections/"),
        api.get("/finance/payments/"),
      ]);

      const invList = invRes.data.results || invRes.data;
      const hList = headRes.data.results || headRes.data;
      const sList = secRes.data.results || secRes.data;
      const pList = payRes.data.results || payRes.data;

      setInvoices(invList);
      setFeeHeads(hList);
      setSections(sList);
      setPayments(pList);

      if (sList.length > 0 && !batchData.section_id) {
        setBatchData((prev) => ({ ...prev, section_id: sList[0].id }));
      }
      if (hList.length > 0 && !batchData.fee_head_id) {
        setBatchData((prev) => ({ ...prev, fee_head_id: hList[0].id }));
      }
    } catch (err) {
      console.error("Failed to load finance data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, [search, statusFilter]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setIsPaying(true);
    setPayError(null);
    try {
      await api.post(`/finance/invoices/${selectedInvoice.id}/record-payment/`, {
        amount_paid: payAmount,
        payment_method: payMethod,
        transaction_id: trxId,
      });
      setPaymentModalOpen(false);
      fetchFinanceData();
    } catch (err: any) {
      setPayError(err.response?.data?.error || "Payment recording failed.");
    } finally {
      setIsPaying(false);
    }
  };

  const handleBatchGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setBatchSuccess(false);
    try {
      await api.post("/finance/invoices/batch-generate/", batchData);
      setBatchSuccess(true);
      fetchFinanceData();
      setTimeout(() => setBatchSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to generate batch invoices", err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-600" /> Fees & BDT Accounting
          </h1>
          <p className="text-xs text-slate-500">
            Tuition billing, MFS transactions (bKash/Nagad), automated status tracking, and receipts
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-200/60 dark:bg-slate-900 border max-w-fit">
        <button
          onClick={() => setActiveTab("invoices")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "invoices"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <CreditCard className="w-4 h-4" /> Invoices & Dues
        </button>
        <button
          onClick={() => setActiveTab("batch")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "batch"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Plus className="w-4 h-4" /> Batch Invoice Generator
        </button>
        <button
          onClick={() => setActiveTab("heads")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "heads"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Receipt className="w-4 h-4" /> Fee Heads (ফি এর খাত)
        </button>
        <button
          onClick={() => setActiveTab("payments")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "payments"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <CheckCircle className="w-4 h-4" /> Payment Ledger
        </button>
      </div>

      {/* INVOICES TAB */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by student name, invoice no, or admission ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold"
              >
                <option value="">All Invoice Statuses</option>
                <option value="PENDING">Pending (বকেয়া)</option>
                <option value="PARTIAL">Partially Paid</option>
                <option value="PAID">Paid in Full</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b font-bold uppercase text-[10px]">
                    <th className="p-4">Invoice No</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Particulars</th>
                    <th className="p-4">Net Amount</th>
                    <th className="p-4">Paid</th>
                    <th className="p-4">Due</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="text-center p-8 text-slate-400">Loading invoices...</td>
                    </tr>
                  ) : invoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center p-8 text-slate-400">No invoices found.</td>
                    </tr>
                  ) : (
                    invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-4 font-mono font-bold">{inv.invoice_no}</td>
                        <td className="p-4">
                          <p className="font-bold text-slate-900 dark:text-slate-100">{inv.student_name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{inv.admission_number}</p>
                        </td>
                        <td className="p-4 font-medium">{inv.title}</td>
                        <td className="p-4 font-bold">{formatBDT(inv.net_amount)}</td>
                        <td className="p-4 font-bold text-emerald-600">{formatBDT(inv.paid_amount)}</td>
                        <td className="p-4 font-bold text-rose-600">{formatBDT(inv.due_amount)}</td>
                        <td className="p-4">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(inv.status)}`}>
                            {inv.status_display}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-1">
                          {inv.status !== "PAID" && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setPayAmount(inv.due_amount.toString());
                                setPaymentModalOpen(true);
                              }}
                              className="font-bold"
                            >
                              Collect Fee
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setReceiptData(inv);
                              setReceiptOpen(true);
                            }}
                            title="Print Money Receipt"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* BATCH GENERATOR TAB */}
      {activeTab === "batch" && (
        <Card className="max-w-2xl p-6">
          <div className="space-y-1 mb-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Batch Tuition Fee Invoicing</h3>
            <p className="text-xs text-slate-500">
              Generate monthly tuition fees for all active students in a designated class section at once
            </p>
          </div>

          {batchSuccess && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-semibold">
              ✓ Invoices generated successfully for all enrolled students in the section!
            </div>
          )}

          <form onSubmit={handleBatchGenerate} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Target Section</label>
                <select
                  value={batchData.section_id}
                  onChange={(e) => setBatchData({ ...batchData, section_id: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
                  required
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>{s.classroom_name} - {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Fee Head</label>
                <select
                  value={batchData.fee_head_id}
                  onChange={(e) => setBatchData({ ...batchData, fee_head_id: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
                  required
                >
                  {feeHeads.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              label="Invoice Title"
              value={batchData.title}
              onChange={(e) => setBatchData({ ...batchData, title: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Billing Amount (৳ BDT)"
                type="number"
                value={batchData.amount}
                onChange={(e) => setBatchData({ ...batchData, amount: e.target.value })}
                required
              />
              <Input
                label="Payment Due Date"
                type="date"
                value={batchData.due_date}
                onChange={(e) => setBatchData({ ...batchData, due_date: e.target.value })}
                required
              />
            </div>

            <Button type="submit" isLoading={isGenerating} className="w-full font-bold h-11">
              Generate Section Invoices
            </Button>
          </form>
        </Card>
      )}

      {/* FEE HEADS TAB */}
      {activeTab === "heads" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {feeHeads.map((head) => (
            <Card key={head.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-400">{head.code}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                  {head.is_recurring ? "Recurring Monthly" : "One-Time"}
                </span>
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">{head.name}</h4>
              <p className="text-xl font-black text-emerald-600">{formatBDT(head.default_amount)}</p>
            </Card>
          ))}
        </div>
      )}

      {/* PAYMENT LEDGER TAB */}
      {activeTab === "payments" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b font-bold uppercase text-[10px]">
                  <th className="p-4">Receipt No</th>
                  <th className="p-4">Amount Paid</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">MFS TrxID / Voucher</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Received By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4 font-mono font-bold text-emerald-600">{p.receipt_no}</td>
                    <td className="p-4 font-black text-sm">{formatBDT(p.amount_paid)}</td>
                    <td className="p-4 font-bold">{p.payment_method_display}</td>
                    <td className="p-4 font-mono text-slate-500">{p.transaction_id || "N/A (Cash)"}</td>
                    <td className="p-4 text-slate-500">{formatDate(p.paid_at)}</td>
                    <td className="p-4">{p.received_by_name || "Office Cashier"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Record Payment Modal */}
      <Modal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Record Fee Collection"
        description="Receive student fees through Cash, bKash, or Nagad"
        maxWidth="md"
      >
        {selectedInvoice && (
          <form onSubmit={handleRecordPayment} className="space-y-4">
            {payError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{payError}</span>
              </div>
            )}

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs space-y-1">
              <p><strong>Invoice:</strong> {selectedInvoice.invoice_no}</p>
              <p><strong>Student:</strong> {selectedInvoice.student_name} ({selectedInvoice.admission_number})</p>
              <p><strong>Total Due:</strong> <span className="font-bold text-rose-600">{formatBDT(selectedInvoice.due_amount)}</span></p>
            </div>

            <Input
              label="Payment Amount (৳ BDT)"
              type="number"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              required
            />

            <div>
              <label className="block text-xs font-semibold mb-1">Payment Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
              >
                <option value="CASH">Cash (নগদ গ্রহণ)</option>
                <option value="BKASH">bKash (বিকাশ)</option>
                <option value="NAGAD">Nagad (নগদ)</option>
                <option value="ROCKET">Rocket (রকেট)</option>
                <option value="BANK_DEPOSIT">Bank Deposit Slip</option>
              </select>
            </div>

            {payMethod !== "CASH" && (
              <Input
                label="Transaction ID (TrxID) / Bank Slip No"
                placeholder="e.g. 9J88KK201"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                required
              />
            )}

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setPaymentModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isPaying}>
                Record Payment
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Money Receipt Modal (Printable) */}
      <Modal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        title="Student Money Receipt"
        maxWidth="md"
      >
        {receiptData && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 print-container text-xs space-y-4">
              <div className="text-center pb-2 border-b space-y-1">
                <h3 className="font-black text-base uppercase">DHAKA MODEL HIGH SCHOOL & COLLEGE</h3>
                <p className="text-[10px] text-slate-500">Dhanmondi, Dhaka • EIIN: 108254</p>
                <div className="inline-block px-3 py-0.5 rounded-full bg-slate-100 font-bold uppercase text-[10px]">
                  OFFICIAL MONEY RECEIPT
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <p><strong>Invoice No:</strong> {receiptData.invoice_no}</p>
                <p><strong>Date:</strong> {formatDate(receiptData.created_at)}</p>
                <p><strong>Student:</strong> {receiptData.student_name}</p>
                <p><strong>Admission ID:</strong> {receiptData.admission_number}</p>
              </div>

              <div className="border-t border-b py-2 space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>Particulars: {receiptData.title}</span>
                  <span>{formatBDT(receiptData.net_amount)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Paid Amount:</span>
                  <span>{formatBDT(receiptData.paid_amount)}</span>
                </div>
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Due Balance:</span>
                  <span>{formatBDT(receiptData.due_amount)}</span>
                </div>
              </div>

              <div className="pt-6 flex justify-between text-[10px] text-slate-500">
                <div className="text-center">
                  <div className="border-t border-slate-400 w-24 pt-1">Student / Payee</div>
                </div>
                <div className="text-center">
                  <div className="border-t border-slate-400 w-24 pt-1">Authorized Cashier</div>
                </div>
              </div>
            </div>

            <Button onClick={() => window.print()} className="w-full font-bold">
              <Printer className="w-4 h-4 mr-1.5" /> Print Money Receipt
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
