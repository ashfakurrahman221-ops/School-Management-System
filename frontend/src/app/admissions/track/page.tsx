"use client";

import React, { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, getStatusBadgeClass } from "@/lib/utils";
import { GraduationCap, Search, ArrowLeft, CheckCircle, Clock } from "lucide-react";

export default function TrackAdmissionPage() {
  const [appNo, setAppNo] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.get(`/admissions/applications/track/?application_no=${appNo.trim()}&phone=${phone.trim()}`);
      setResult(res.data);
    } catch (err: any) {
      setError("No application found with the provided Application ID and Mobile Number.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-600 text-white">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Track Admission Application</h1>
          <p className="text-xs text-slate-500">Check review status and enrollment progress</p>
        </div>

        <form onSubmit={handleTrack} className="space-y-4">
          <Input
            label="Application Reference No"
            placeholder="e.g. ADM-XXXXXXXX"
            value={appNo}
            onChange={(e) => setAppNo(e.target.value)}
            required
          />
          <Input
            label="Registered Mobile Phone"
            placeholder="e.g. 017XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Button type="submit" isLoading={loading} className="w-full font-bold">
            <Search className="w-4 h-4 mr-1.5" /> Check Status
          </Button>
        </form>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs text-center">
            {error}
          </div>
        )}

        {result && (
          <div className="p-5 rounded-2xl border bg-slate-50 dark:bg-slate-800 space-y-3 text-xs animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{result.application_no}</span>
              <span className={`px-2 py-0.5 rounded-full font-bold border ${getStatusBadgeClass(result.status)}`}>
                {result.status_display}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
              <p><strong>Candidate:</strong> {result.applicant_name_en}</p>
              <p><strong>Applied Class:</strong> {result.classroom_name}</p>
              <p><strong>Date Applied:</strong> {formatDate(result.created_at)}</p>
            </div>
            {result.status === "APPROVED" && (
              <p className="text-emerald-600 font-semibold pt-1">
                ✓ Application Approved! Please contact the school office to complete class roll assignment.
              </p>
            )}
            {result.status === "ENROLLED" && (
              <p className="text-emerald-600 font-semibold pt-1">
                ✓ Student officially enrolled and admitted into the institution!
              </p>
            )}
          </div>
        )}

        <div className="text-center pt-2">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
