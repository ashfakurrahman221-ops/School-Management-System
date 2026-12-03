"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ExamTerm, Section, Subject } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { getGradeBadgeClass } from "@/lib/utils";
import { Award, Layers, CheckCircle2, Printer, FileSpreadsheet, Eye, Plus } from "lucide-react";

export default function ExaminationsPage() {
  const [activeTab, setActiveTab] = useState<"terms" | "marks" | "tabulation">("tabulation");
  const [terms, setTerms] = useState<ExamTerm[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Tabulation sheet state
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [tabulationData, setTabulationData] = useState<any>(null);
  const [tabLoading, setTabLoading] = useState<boolean>(false);

  // Individual Report Card Modal
  const [reportCardData, setReportCardData] = useState<any>(null);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  // Batch Marks Entry State
  const [entrySubject, setEntrySubject] = useState<string>("");
  const [markSheetStudents, setMarkSheetStudents] = useState<any[]>([]);
  const [marksSaved, setMarksSaved] = useState<boolean>(false);
  const [isSavingMarks, setIsSavingMarks] = useState<boolean>(false);

  const fetchMetadata = async () => {
    try {
      const [termRes, secRes, subRes] = await Promise.all([
        api.get("/exams/terms/"),
        api.get("/academics/sections/"),
        api.get("/academics/subjects/"),
      ]);
      const tList = termRes.data.results || termRes.data;
      const sList = secRes.data.results || secRes.data;
      const subList = subRes.data.results || subRes.data;

      setTerms(tList);
      setSections(sList);
      setSubjects(subList);

      if (tList.length > 0) setSelectedTerm(tList[0].id);
      if (sList.length > 0) setSelectedSection(sList[0].id);
      if (subList.length > 0) setEntrySubject(subList[0].id);
    } catch (err) {
      console.error("Failed to load exam metadata", err);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchTabulation = async () => {
    if (!selectedTerm || !selectedSection) return;
    setTabLoading(true);
    try {
      const res = await api.get(`/exams/marks/tabulation-sheet/?exam_term_id=${selectedTerm}&section_id=${selectedSection}`);
      setTabulationData(res.data);
    } catch (err) {
      console.error("Failed to fetch tabulation sheet", err);
      setTabulationData(null);
    } finally {
      setTabLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "tabulation") {
      fetchTabulation();
    }
  }, [selectedTerm, selectedSection, activeTab]);

  const viewReportCard = async (studentId: string) => {
    if (!selectedTerm) return;
    try {
      const res = await api.get(`/exams/marks/report-card/?exam_term_id=${selectedTerm}&student_id=${studentId}`);
      setReportCardData(res.data);
      setIsReportOpen(true);
    } catch (err) {
      console.error("Failed to fetch report card", err);
    }
  };

  // Load student list for marks entry
  const loadMarkEntryRoster = async () => {
    if (!selectedSection) return;
    try {
      const res = await api.get(`/attendance/records/section-sheet/?section_id=${selectedSection}&date=${new Date().toISOString().split("T")[0]}`);
      const stds = res.data.students || [];
      setMarkSheetStudents(
        stds.map((s: any) => ({
          student_id: s.student_id,
          roll_number: s.roll_number,
          name: s.name,
          cq_score: "50",
          mcq_score: "25",
          practical_score: "0",
        }))
      );
    } catch (err) {
      console.error("Failed to load roster for marks entry", err);
    }
  };

  useEffect(() => {
    if (activeTab === "marks") {
      loadMarkEntryRoster();
    }
  }, [activeTab, selectedSection]);

  const handleSaveBatchMarks = async () => {
    if (!selectedTerm || !entrySubject || markSheetStudents.length === 0) return;
    setIsSavingMarks(true);
    setMarksSaved(false);
    try {
      await api.post("/exams/marks/batch-submit/", {
        exam_term_id: selectedTerm,
        subject_id: entrySubject,
        records: markSheetStudents.map((s) => ({
          student_id: s.student_id,
          cq_score: parseFloat(s.cq_score || 0),
          mcq_score: parseFloat(s.mcq_score || 0),
          practical_score: parseFloat(s.practical_score || 0),
        })),
      });
      setMarksSaved(true);
      setTimeout(() => setMarksSaved(false), 4000);
    } catch (err) {
      console.error("Failed to save marks", err);
    } finally {
      setIsSavingMarks(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Award className="w-6 h-6 text-emerald-600" /> Examination & GPA 5.0 Engine
          </h1>
          <p className="text-xs text-slate-500">
            NCTB CQ/MCQ evaluation, Bangladesh Education Board GPA 5.0 tabulation sheet, and report cards
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-200/60 dark:bg-slate-900 border max-w-fit">
        <button
          onClick={() => setActiveTab("tabulation")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "tabulation"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" /> Board Tabulation Sheet
        </button>
        <button
          onClick={() => setActiveTab("marks")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "marks"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Layers className="w-4 h-4" /> Marks Entry Sheet
        </button>
        <button
          onClick={() => setActiveTab("terms")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "terms"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Award className="w-4 h-4" /> Examination Terms
        </button>
      </div>

      {/* TABULATION SHEET TAB */}
      {activeTab === "tabulation" && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Select Exam Term</label>
                  <select
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  >
                    {terms.map((t) => (
                      <option key={t.id} value={t.id}>{t.name} ({t.academic_year_name})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Select Section</label>
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  >
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.classroom_name} - {s.name} ({s.shift_display})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Button onClick={() => window.print()} variant="outline" size="sm" className="font-bold">
                <Printer className="w-4 h-4 mr-1.5" /> Print Tabulation Sheet
              </Button>
            </div>
          </Card>

          {/* Tabulation Matrix */}
          <Card className="overflow-hidden print-container">
            <div className="p-5 border-b flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                  Academic Tabulation Sheet
                </h3>
                <p className="text-xs text-slate-500">
                  {tabulationData?.exam_term?.name} • Class: {tabulationData?.section?.class_name} ({tabulationData?.section?.name})
                </p>
              </div>
              <Badge variant="success">Bangladesh Board Scale (5.00)</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-3 w-14">Roll</th>
                    <th className="p-3">Student Name</th>
                    {tabulationData?.subjects?.map((sub: any) => (
                      <th key={sub.id} className="p-3 text-center border-l">
                        {sub.name} ({sub.code})
                      </th>
                    ))}
                    <th className="p-3 text-center border-l font-black">Total</th>
                    <th className="p-3 text-center font-black">GPA</th>
                    <th className="p-3 text-center font-black">Grade</th>
                    <th className="p-3 text-center font-black">Merit</th>
                    <th className="p-3 text-right no-print">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tabLoading ? (
                    <tr>
                      <td colSpan={10} className="text-center p-8 text-slate-400">Loading tabulation data...</td>
                    </tr>
                  ) : !tabulationData || tabulationData.tabulation?.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center p-8 text-slate-400">No marks entered for this exam term and section.</td>
                    </tr>
                  ) : (
                    tabulationData.tabulation.map((row: any) => (
                      <tr key={row.student_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-black text-sm">#{row.roll_number}</td>
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{row.name}</td>
                        {row.subjects?.map((s: any) => (
                          <td key={s.subject_id} className="p-3 text-center border-l font-mono">
                            <span className="font-bold">{s.total}</span>
                            <span className={`ml-1 text-[10px] font-bold px-1 rounded ${getGradeBadgeClass(s.grade)}`}>
                              {s.grade}
                            </span>
                          </td>
                        ))}
                        <td className="p-3 text-center border-l font-black text-slate-900 dark:text-slate-100 text-sm">
                          {row.total_marks}
                        </td>
                        <td className="p-3 text-center font-black text-emerald-700 dark:text-emerald-400 text-sm">
                          {row.gpa.toFixed(2)}
                        </td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-lg text-xs font-black border ${getGradeBadgeClass(row.letter_grade)}`}>
                            {row.letter_grade}
                          </span>
                        </td>
                        <td className="p-3 text-center font-black text-indigo-600 dark:text-indigo-400 text-sm">
                          {row.merit_position}
                        </td>
                        <td className="p-3 text-right no-print">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewReportCard(row.student_id)}
                            title="Generate Individual Marksheet"
                          >
                            <Eye className="w-3.5 h-3.5" />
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

      {/* MARKS ENTRY TAB */}
      {activeTab === "marks" && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Select Exam Term</label>
                  <select
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-xl border bg-slate-50 dark:bg-slate-900 font-bold"
                  >
                    {terms.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Select Section</label>
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-xl border bg-slate-50 dark:bg-slate-900 font-bold"
                  >
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>{s.classroom_name} - {s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Select Subject</label>
                  <select
                    value={entrySubject}
                    onChange={(e) => setEntrySubject(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-xl border bg-slate-50 dark:bg-slate-900 font-bold text-emerald-600"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>{sub.name_en} ({sub.code})</option>
                    ))}
                  </select>
                </div>
              </div>
              <Button onClick={handleSaveBatchMarks} isLoading={isSavingMarks} className="font-bold">
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Submit Marks
              </Button>
            </div>
          </Card>

          {marksSaved && (
            <div className="p-3.5 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-semibold">
              ✓ Marks successfully saved and GPA points calculated automatically!
            </div>
          )}

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b font-bold uppercase text-[10px]">
                    <th className="p-4 w-16">Roll</th>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">CQ / Written Score</th>
                    <th className="p-4">MCQ Score</th>
                    <th className="p-4">Practical Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {markSheetStudents.map((std) => (
                    <tr key={std.student_id}>
                      <td className="p-4 font-black text-sm">#{std.roll_number}</td>
                      <td className="p-4 font-bold">{std.name}</td>
                      <td className="p-4">
                        <input
                          type="number"
                          value={std.cq_score}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMarkSheetStudents((prev) =>
                              prev.map((s) => (s.student_id === std.student_id ? { ...s, cq_score: val } : s))
                            );
                          }}
                          className="w-24 px-2.5 py-1 text-xs rounded-lg border bg-white dark:bg-slate-900 font-mono font-bold"
                        />
                      </td>
                      <td className="p-4">
                        <input
                          type="number"
                          value={std.mcq_score}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMarkSheetStudents((prev) =>
                              prev.map((s) => (s.student_id === std.student_id ? { ...s, mcq_score: val } : s))
                            );
                          }}
                          className="w-24 px-2.5 py-1 text-xs rounded-lg border bg-white dark:bg-slate-900 font-mono font-bold"
                        />
                      </td>
                      <td className="p-4">
                        <input
                          type="number"
                          value={std.practical_score}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMarkSheetStudents((prev) =>
                              prev.map((s) => (s.student_id === std.student_id ? { ...s, practical_score: val } : s))
                            );
                          }}
                          className="w-24 px-2.5 py-1 text-xs rounded-lg border bg-white dark:bg-slate-900 font-mono font-bold"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* EXAM TERMS TAB */}
      {activeTab === "terms" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {terms.map((t) => (
            <Card key={t.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{t.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{t.academic_year_name}</p>
                </div>
                <Badge variant={t.is_published ? "success" : "warning"}>
                  {t.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <div className="pt-2 border-t text-xs text-slate-500 space-y-1">
                <p>Exam Type: {t.exam_type_display}</p>
                <p>Timeline: {t.start_date} to {t.end_date}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Report Card Modal (Printable) */}
      <Modal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        title="Official Academic Transcript / Marksheet"
        maxWidth="2xl"
      >
        {reportCardData && (
          <div className="space-y-6">
            <div className="p-8 rounded-3xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 print-container text-xs">
              {/* Institutional Header */}
              <div className="text-center pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1">
                <h2 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                  {reportCardData.school?.name_en}
                </h2>
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {reportCardData.school?.name_bn}
                </p>
                <p className="text-[11px] text-slate-500">
                  EIIN: {reportCardData.school?.eiin} • Board: {reportCardData.school?.board}
                </p>
                <div className="inline-block px-3 py-1 mt-2 rounded-full bg-slate-100 dark:bg-slate-800 font-extrabold uppercase tracking-wider text-[11px]">
                  {reportCardData.exam?.name}
                </div>
              </div>

              {/* Student Metadata */}
              <div className="grid grid-cols-2 gap-3 py-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p><strong>Student Name:</strong> {reportCardData.student?.name} ({reportCardData.student?.bangla_name})</p>
                  <p><strong>Admission ID:</strong> {reportCardData.student?.admission_number}</p>
                  <p><strong>Father:</strong> {reportCardData.student?.father_name}</p>
                </div>
                <div>
                  <p><strong>Class:</strong> {reportCardData.student?.class_name}</p>
                  <p><strong>Section & Roll:</strong> {reportCardData.student?.section_name} • Roll: #{reportCardData.student?.roll_number}</p>
                  <p><strong>Mother:</strong> {reportCardData.student?.mother_name}</p>
                </div>
              </div>

              {/* Marks Table */}
              <div className="py-4">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b font-bold uppercase text-[10px] text-slate-500">
                      <th className="py-2">Subject</th>
                      <th className="py-2 text-center">Total</th>
                      <th className="py-2 text-center">CQ</th>
                      <th className="py-2 text-center">MCQ</th>
                      <th className="py-2 text-center">Obtained</th>
                      <th className="py-2 text-center">Grade</th>
                      <th className="py-2 text-center">GP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {reportCardData.results?.map((r: any) => (
                      <tr key={r.code}>
                        <td className="py-2 font-semibold">{r.subject_name} ({r.code})</td>
                        <td className="py-2 text-center">{r.total_marks}</td>
                        <td className="py-2 text-center">{r.cq}</td>
                        <td className="py-2 text-center">{r.mcq}</td>
                        <td className="py-2 text-center font-bold">{r.obtained}</td>
                        <td className="py-2 text-center font-bold">{r.letter_grade}</td>
                        <td className="py-2 text-center font-bold">{r.grade_point.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary GPA Box */}
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">Total Marks Obtained</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {reportCardData.summary?.total_obtained}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 font-bold uppercase">Grade Point Average</p>
                  <p className="text-3xl font-black text-emerald-700 dark:text-emerald-400">
                    GPA {reportCardData.summary?.gpa?.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 font-bold uppercase">Result</p>
                  <span className={`inline-block px-3 py-1 text-sm font-black rounded-lg border ${getGradeBadgeClass(reportCardData.summary?.letter_grade)}`}>
                    {reportCardData.summary?.letter_grade} ({reportCardData.summary?.is_passed ? "PASSED" : "FAILED"})
                  </span>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-3 text-center pt-12 mt-6 border-t text-[11px] text-slate-600">
                <div>
                  <div className="border-t border-slate-400 w-32 mx-auto pt-1 font-bold">Class Teacher</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 w-32 mx-auto pt-1 font-bold">Controller of Exams</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 w-32 mx-auto pt-1 font-bold">Headmaster / Principal</div>
                </div>
              </div>
            </div>

            <Button onClick={() => window.print()} className="w-full font-bold">
              <Printer className="w-4 h-4 mr-1.5" /> Print Marksheet
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
