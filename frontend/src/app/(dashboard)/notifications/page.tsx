"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Notice, SMSLog } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { BellRing, Send, MessageSquare, Plus, FileText, CheckCircle2 } from "lucide-react";

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<"notices" | "sms" | "logs">("notices");
  const [notices, setNotices] = useState<Notice[]>([]);
  const [smsLogs, setSmsLogs] = useState<SMSLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // New Notice Modal
  const [noticeModalOpen, setNoticeModalOpen] = useState<boolean>(false);
  const [newNotice, setNewNotice] = useState({
    title: "",
    content: "",
    target_role: "ALL",
    is_published: true,
  });

  // SMS Form
  const [smsData, setSmsData] = useState({
    recipient_phone: "01711002233",
    message_body: "সম্মানিত অভিভাবক, আপনার সন্তান আজকে বিদ্যালয়ে অনুপস্থিত ছিল। - ঢাকা মডেল হাই স্কুল",
    sms_type: "ATTENDANCE_ABSENT",
  });
  const [isSendingSMS, setIsSendingSMS] = useState<boolean>(false);
  const [smsSuccess, setSmsSuccess] = useState<boolean>(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [nRes, sRes] = await Promise.all([
        api.get("/notifications/notices/"),
        api.get("/notifications/sms-logs/"),
      ]);
      setNotices(nRes.data.results || nRes.data);
      setSmsLogs(sRes.data.results || sRes.data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/notifications/notices/", newNotice);
      setNoticeModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to publish notice", err);
    }
  };

  const handleSendSMS = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingSMS(true);
    setSmsSuccess(false);
    try {
      await api.post("/notifications/sms-logs/send-sms/", smsData);
      setSmsSuccess(true);
      fetchData();
      setTimeout(() => setSmsSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to dispatch SMS", err);
    } finally {
      setIsSendingSMS(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <BellRing className="w-6 h-6 text-emerald-600" /> Circulars & Bengali SMS Gateway
          </h1>
          <p className="text-xs text-slate-500">
            Publish institutional notices and dispatch Unicode Bengali SMS to students and guardians
          </p>
        </div>
        {activeTab === "notices" && (
          <Button onClick={() => setNoticeModalOpen(true)} className="font-bold">
            <Plus className="w-4 h-4 mr-1.5" /> Publish Circular
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-200/60 dark:bg-slate-900 border max-w-fit">
        <button
          onClick={() => setActiveTab("notices")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "notices"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <FileText className="w-4 h-4" /> Notice Board (নোটিশ বোর্ড)
        </button>
        <button
          onClick={() => setActiveTab("sms")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "sms"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Send className="w-4 h-4" /> Instant SMS Dispatcher
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "logs"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <MessageSquare className="w-4 h-4" /> SMS Delivery Logs
        </button>
      </div>

      {/* NOTICES TAB */}
      {activeTab === "notices" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notices.map((n) => (
            <Card key={n.id} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant={n.target_role === "ALL" ? "default" : "info"}>
                  Audience: {n.target_role_display}
                </Badge>
                <span className="text-[11px] text-slate-400">{formatDate(n.created_at)}</span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{n.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {n.content}
              </p>
            </Card>
          ))}
        </div>
      )}

      {/* SMS DISPATCHER TAB */}
      {activeTab === "sms" && (
        <Card className="max-w-2xl p-6">
          <div className="space-y-1 mb-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Bangla Unicode SMS Dispatcher</h3>
            <p className="text-xs text-slate-500">
              Integrates with Bangladesh SMS Gateways (Greenweb / Teletalk / SSL Wireless)
            </p>
          </div>

          {smsSuccess && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>SMS successfully queued and dispatched through the gateway!</span>
            </div>
          )}

          <form onSubmit={handleSendSMS} className="space-y-4">
            <Input
              label="Recipient Mobile Phone (E.164 BD Format)"
              placeholder="e.g. 017XXXXXXXX"
              value={smsData.recipient_phone}
              onChange={(e) => setSmsData({ ...smsData, recipient_phone: e.target.value })}
              required
            />

            <div>
              <label className="block text-xs font-semibold mb-1">Message Category</label>
              <select
                value={smsData.sms_type}
                onChange={(e) => setSmsData({ ...smsData, sms_type: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
              >
                <option value="ATTENDANCE_ABSENT">Absent Notification (অনুপস্থিতি বার্তা)</option>
                <option value="EXAM_RESULT">Exam Result Announcement (ফলাফল সংক্রান্ত)</option>
                <option value="FEE_REMINDER">Fee Dues Reminder (বকেয়া নোটিশ)</option>
                <option value="GENERAL_NOTICE">General Notice / Holiday Alert (সাধারণ নোটিশ)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Message Body (Unicode Bengali)</label>
              <textarea
                rows={4}
                value={smsData.message_body}
                onChange={(e) => setSmsData({ ...smsData, message_body: e.target.value })}
                className="w-full p-3 text-xs rounded-lg border bg-white dark:bg-slate-900"
                required
              />
              <p className="text-[10px] text-slate-400 text-right mt-1">
                Characters: {smsData.message_body.length} • 1 SMS (Unicode: 70 chars/part)
              </p>
            </div>

            <Button type="submit" isLoading={isSendingSMS} className="w-full font-bold h-11">
              <Send className="w-4 h-4 mr-1.5" /> Dispatch Instant SMS
            </Button>
          </form>
        </Card>
      )}

      {/* SMS LOGS TAB */}
      {activeTab === "logs" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b font-bold uppercase text-[10px]">
                  <th className="p-4">Recipient Phone</th>
                  <th className="p-4">SMS Type</th>
                  <th className="p-4">Message Text</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {smsLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-4 font-mono font-bold text-emerald-600">{log.recipient_phone}</td>
                    <td className="p-4 font-semibold">{log.sms_type_display}</td>
                    <td className="p-4 max-w-md truncate">{log.message_body}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {log.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400">{formatDate(log.sent_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Publish Notice Modal */}
      <Modal
        isOpen={noticeModalOpen}
        onClose={() => setNoticeModalOpen(false)}
        title="Publish Official Notice"
        maxWidth="md"
      >
        <form onSubmit={handleCreateNotice} className="space-y-4">
          <Input
            label="Notice Title"
            placeholder="e.g. রমজানের ছুটি সংক্রান্ত নোটিশ"
            value={newNotice.title}
            onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold mb-1">Target Audience</label>
            <select
              value={newNotice.target_role}
              onChange={(e) => setNewNotice({ ...newNotice, target_role: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
            >
              <option value="ALL">All (সকলের জন্য)</option>
              <option value="STUDENT">Students Only</option>
              <option value="TEACHER">Teachers & Staff</option>
              <option value="PARENT">Parents Only</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Notice Description</label>
            <textarea
              rows={4}
              value={newNotice.content}
              onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
              className="w-full p-3 text-xs rounded-lg border bg-white dark:bg-slate-900"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setNoticeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Notice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
