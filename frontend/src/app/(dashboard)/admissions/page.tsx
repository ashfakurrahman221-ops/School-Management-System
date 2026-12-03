"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { AdmissionApplication, Section } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatDate, getStatusBadgeClass } from "@/lib/utils";
import { UserPlus, Search, CheckCircle, XCircle, UserCheck, AlertCircle } from "lucide-react";

export default function AdmissionsPage() {
  const [applications, setApplications] = useState<AdmissionApplication[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");

  // 1-Click Enroll Modal State
  const [enrollModalOpen, setEnrollModalOpen] = useState<boolean>(false);
  const [selectedApp, setSelectedApp] = useState<AdmissionApplication | null>(null);
  const [enrollSection, setEnrollSection] = useState<string>("");
  const [enrollRoll, setEnrollRoll] = useState<number>(1);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [isEnrolling, setIsEnrolling] = useState<boolean>(false);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      let url = "/admissions/applications/?";
      if (search) url += `search=${encodeURIComponent(search)}`;
      const res = await api.get(url);
      setApplications(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load admission applications", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSections = async () => {
    try {
      const res = await api.get("/academics/sections/");
      setSections(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load sections", err);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [search]);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await api.patch(`/admissions/applications/${id}/`, { status: newStatus });
      fetchApplications();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setIsEnrolling(true);
    setEnrollError(null);
    try {
      await api.post(`/admissions/applications/${selectedApp.id}/enroll/`, {
        section_id: enrollSection,
        roll_number: Number(enrollRoll),
      });
      setEnrollModalOpen(false);
      fetchApplications();
    } catch (err: any) {
      setEnrollError(err.response?.data?.error || "Enrollment failed. Roll number might already be assigned.");
    } finally {
      setIsEnrolling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-emerald-600" /> Admission Desk & Enrollment
          </h1>
          <p className="text-xs text-slate-500">
            Review applicant forms, approve entries, and execute 1-Click Enrollment
          </p>
        </div>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Applicant Name, Application ID, or Guardian Mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </Card>

      {/* Applications Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                <th className="p-4">Application ID</th>
                <th className="p-4">Applicant Candidate</th>
                <th className="p-4">Applied Class</th>
                <th className="p-4">Guardian Phone</th>
                <th className="p-4">Date Applied</th>
                <th className="p-4">Review Status</th>
                <th className="p-4 text-right">Enrollment Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">Loading applications...</td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">No admission applications found.</td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {app.application_no}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {app.applicant_name_en}
                      </p>
                      {app.applicant_name_bn && (
                        <p className="text-[11px] text-slate-500">{app.applicant_name_bn}</p>
                      )}
                    </td>
                    <td className="p-4 font-semibold text-emerald-700 dark:text-emerald-400">
                      {app.classroom_name}
                    </td>
                    <td className="p-4 font-mono">{app.guardian_phone}</td>
                    <td className="p-4 text-slate-500">{formatDate(app.created_at)}</td>
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(app.status)}`}>
                        {app.status_display}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      {app.status === "PENDING" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStatus(app.id, "APPROVED")}
                            className="text-emerald-600 border-emerald-300"
                          >
                            <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStatus(app.id, "REJECTED")}
                            className="text-rose-600 border-rose-300"
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                          </Button>
                        </>
                      )}

                      {app.status === "APPROVED" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedApp(app);
                            setEnrollSection(sections[0]?.id || "");
                            setEnrollModalOpen(true);
                          }}
                          className="font-bold"
                        >
                          <UserCheck className="w-3.5 h-3.5 mr-1.5" /> 1-Click Enroll
                        </Button>
                      )}

                      {app.status === "ENROLLED" && (
                        <span className="text-xs text-emerald-600 font-bold">✓ Enrolled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 1-Click Enrollment Modal */}
      <Modal
        isOpen={enrollModalOpen}
        onClose={() => setEnrollModalOpen(false)}
        title="Execute 1-Click Enrollment"
        description="Convert approved admission candidate into official student account & roll number"
        maxWidth="md"
      >
        {selectedApp && (
          <form onSubmit={handleEnrollSubmit} className="space-y-4">
            {enrollError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{enrollError}</span>
              </div>
            )}

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs space-y-1">
              <p><strong>Candidate:</strong> {selectedApp.applicant_name_en}</p>
              <p><strong>Applied Class:</strong> {selectedApp.classroom_name}</p>
              <p><strong>Guardian Phone:</strong> {selectedApp.guardian_phone}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Assign Section
              </label>
              <select
                value={enrollSection}
                onChange={(e) => setEnrollSection(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                required
              >
                <option value="">Select Section</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.classroom_name} - {sec.name} ({sec.shift_display})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Assign Class Roll Number"
              type="number"
              min={1}
              value={enrollRoll}
              onChange={(e) => setEnrollRoll(Number(e.target.value))}
              required
            />

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setEnrollModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isEnrolling}>
                Confirm & Enroll Student
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
