"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Section } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Users, Check, X, Clock, AlertTriangle, Send } from "lucide-react";

interface StudentSheetItem {
  student_id: string;
  roll_number: number;
  name: string;
  admission_number: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  remarks: string;
  marked: boolean;
}

export default function DailyAttendancePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState<StudentSheetItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    const fetchSections = async () => {
      try {
        const res = await api.get("/academics/sections/");
        const list = res.data.results || res.data;
        setSections(list);
        if (list.length > 0) {
          setSelectedSection(list[0].id);
        }
      } catch (err) {
        console.error("Failed to load sections", err);
      }
    };
    fetchSections();
  }, []);

  const fetchSheet = async () => {
    if (!selectedSection || !date) return;
    setLoading(true);
    setSavedSuccess(false);
    try {
      const res = await api.get(`/attendance/records/section-sheet/?section_id=${selectedSection}&date=${date}`);
      setStudents(res.data.students || []);
    } catch (err) {
      console.error("Failed to fetch section attendance sheet", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSheet();
  }, [selectedSection, date]);

  const setStudentStatus = (studentId: string, status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED") => {
    setStudents((prev) =>
      prev.map((s) => (s.student_id === studentId ? { ...s, status } : s))
    );
  };

  const markAll = (status: "PRESENT" | "ABSENT") => {
    setStudents((prev) => prev.map((s) => ({ ...s, status })));
  };

  const handleSaveAttendance = async () => {
    if (!selectedSection || students.length === 0) return;
    setSaving(true);
    try {
      await api.post("/attendance/records/bulk-mark/", {
        section_id: selectedSection,
        date: date,
        records: students.map((s) => ({
          student_id: s.student_id,
          status: s.status,
          remarks: s.remarks,
        })),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to save attendance", err);
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students.filter((s) => s.status === "PRESENT").length;
  const absentCount = students.filter((s) => s.status === "ABSENT").length;
  const lateCount = students.filter((s) => s.status === "LATE").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-emerald-600" /> Daily Roll Call
          </h1>
          <p className="text-xs text-slate-500">
            Rapid student roll call marking, absentee count, and automated parental alerts
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSaveAttendance}
            isLoading={saving}
            className="font-bold shadow-md shadow-emerald-700/20"
          >
            <Check className="w-4 h-4 mr-1.5" /> Save Daily Roll Call
          </Button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-300 flex items-center justify-between text-xs font-semibold animate-in fade-in">
          <span>✓ Roll call successfully submitted and recorded to the student transcripts!</span>
          {absentCount > 0 && (
            <span className="text-[11px] font-bold underline cursor-pointer">
              Send Absent SMS Alert to {absentCount} Guardian Phones
            </span>
          )}
        </div>
      )}

      {/* Control Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Select Section</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
              >
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.classroom_name} - {sec.name} ({sec.shift_display})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Attendance Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Quick Counter Badges & Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <div className="flex gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                Present: {presentCount}
              </span>
              <span className="px-3 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                Absent: {absentCount}
              </span>
              <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                Late: {lateCount}
              </span>
            </div>

            <div className="flex gap-1 border-l pl-3">
              <Button variant="outline" size="sm" onClick={() => markAll("PRESENT")}>
                All Present
              </Button>
              <Button variant="outline" size="sm" onClick={() => markAll("ABSENT")}>
                All Absent
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Roll Call Matrix */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                <th className="p-4 w-20">Roll</th>
                <th className="p-4">Student Name</th>
                <th className="p-4">Admission ID</th>
                <th className="p-4 text-center">Attendance Status</th>
                <th className="p-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-400">Loading section roster...</td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-400">No students enrolled in this section.</td>
                </tr>
              ) : (
                students.map((std) => (
                  <tr key={std.student_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-black text-base text-slate-900 dark:text-slate-100">
                      #{std.roll_number}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{std.name}</p>
                    </td>
                    <td className="p-4 font-mono text-slate-500">{std.admission_number}</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setStudentStatus(std.student_id, "PRESENT")}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                            std.status === "PRESENT"
                              ? "bg-emerald-600 text-white shadow-sm shadow-emerald-700/20"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentStatus(std.student_id, "ABSENT")}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                            std.status === "ABSENT"
                              ? "bg-rose-600 text-white shadow-sm shadow-rose-700/20"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentStatus(std.student_id, "LATE")}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                            std.status === "LATE"
                              ? "bg-amber-500 text-white shadow-sm"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          Late
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentStatus(std.student_id, "EXCUSED")}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                            std.status === "EXCUSED"
                              ? "bg-blue-600 text-white shadow-sm"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          Leave
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <input
                        type="text"
                        placeholder="Optional remarks..."
                        value={std.remarks || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setStudents((prev) =>
                            prev.map((s) => (s.student_id === std.student_id ? { ...s, remarks: val } : s))
                          );
                        }}
                        className="w-full px-2 py-1 text-xs rounded-lg border bg-transparent text-slate-700 dark:text-slate-300"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
