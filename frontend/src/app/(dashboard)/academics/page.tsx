"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ClassRoom, Section, Subject, AcademicYear } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Layers, BookMarked, Calendar, Plus, Check } from "lucide-react";

export default function AcademicsPage() {
  const [activeTab, setActiveTab] = useState<"classes" | "sections" | "subjects" | "years">("classes");
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Add Section Modal
  const [isAddSectionOpen, setIsAddSectionOpen] = useState<boolean>(false);
  const [newSection, setNewSection] = useState({
    classroom: "",
    name: "Jamuna",
    shift: "MORNING",
    medium: "BANGLA_MEDIUM",
    academic_group: "GENERAL",
    room_number: "204",
    capacity: 45,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, subRes, yRes] = await Promise.all([
        api.get("/academics/classes/"),
        api.get("/academics/sections/"),
        api.get("/academics/subjects/"),
        api.get("/academics/years/"),
      ]);
      setClasses(cRes.data.results || cRes.data);
      setSections(sRes.data.results || sRes.data);
      setSubjects(subRes.data.results || subRes.data);
      setYears(yRes.data.results || yRes.data);
      if (cRes.data.results?.[0]?.id) {
        setNewSection((prev) => ({ ...prev, classroom: cRes.data.results[0].id }));
      }
    } catch (err) {
      console.error("Failed to load academic data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/academics/sections/", newSection);
      setIsAddSectionOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to create section", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" /> Academic Architecture
          </h1>
          <p className="text-xs text-slate-500">
            NCTB Curriculum grades (Class 1-10), shifts, sections, subjects, and sessions
          </p>
        </div>
        {activeTab === "sections" && (
          <Button onClick={() => setIsAddSectionOpen(true)} className="font-bold">
            <Plus className="w-4 h-4 mr-1.5" /> Create Section
          </Button>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-200/60 dark:bg-slate-900 border max-w-fit">
        <button
          onClick={() => setActiveTab("classes")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "classes"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Layers className="w-4 h-4" /> Classrooms (1-10)
        </button>
        <button
          onClick={() => setActiveTab("sections")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "sections"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Layers className="w-4 h-4" /> Sections & Shifts
        </button>
        <button
          onClick={() => setActiveTab("subjects")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "subjects"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <BookMarked className="w-4 h-4" /> NCTB Subjects
        </button>
        <button
          onClick={() => setActiveTab("years")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "years"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Calendar className="w-4 h-4" /> Academic Sessions
        </button>
      </div>

      {/* CLASSES TAB */}
      {activeTab === "classes" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Card key={cls.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {cls.name_en}
                  </h3>
                  <p className="text-xs text-emerald-600 font-bold">{cls.name_bn}</p>
                </div>
                <Badge variant={cls.grade_level >= 9 ? "warning" : cls.grade_level >= 6 ? "info" : "success"}>
                  Grade {cls.grade_level}
                </Badge>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>Stage: {cls.stage_display}</span>
                <span>{cls.section_count} Sections</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* SECTIONS TAB */}
      {activeTab === "sections" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-4">Class</th>
                  <th className="p-4">Section Name</th>
                  <th className="p-4">Shift</th>
                  <th className="p-4">Medium</th>
                  <th className="p-4">Group</th>
                  <th className="p-4">Class Teacher</th>
                  <th className="p-4">Enrolled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sections.map((sec) => (
                  <tr key={sec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{sec.classroom_name}</td>
                    <td className="p-4 font-bold text-emerald-600 text-sm">{sec.name}</td>
                    <td className="p-4 font-medium">{sec.shift_display}</td>
                    <td className="p-4">{sec.medium_display}</td>
                    <td className="p-4">{sec.academic_group_display}</td>
                    <td className="p-4 text-slate-700 dark:text-slate-300 font-medium">
                      {sec.class_teacher_name || <span className="text-slate-400 italic">Not Assigned</span>}
                    </td>
                    <td className="p-4 font-black text-slate-900 dark:text-slate-100">
                      {sec.enrolled_students_count} Students
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* SUBJECTS TAB */}
      {activeTab === "subjects" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-4">Code</th>
                  <th className="p-4">Subject Name</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Total Marks</th>
                  <th className="p-4">CQ / Written</th>
                  <th className="p-4">MCQ</th>
                  <th className="p-4">Practical</th>
                  <th className="p-4">Pass Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {subjects.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-emerald-600">{sub.code}</td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{sub.name_en}</p>
                      <p className="text-[11px] text-slate-500">{sub.name_bn}</p>
                    </td>
                    <td className="p-4 font-medium">{sub.classroom_name}</td>
                    <td className="p-4 font-bold">{sub.total_marks}</td>
                    <td className="p-4 font-mono">{sub.cq_marks}</td>
                    <td className="p-4 font-mono">{sub.mcq_marks}</td>
                    <td className="p-4 font-mono">{sub.has_practical ? sub.practical_marks : "-"}</td>
                    <td className="p-4 font-semibold text-rose-600">{sub.pass_marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* SESSIONS TAB */}
      {activeTab === "years" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {years.map((y) => (
            <Card key={y.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">{y.name}</h3>
                {y.is_current ? (
                  <Badge variant="success">Current Active</Badge>
                ) : (
                  <Badge variant="outline">Past Session</Badge>
                )}
              </div>
              <div className="pt-2 border-t text-xs text-slate-500 space-y-1">
                <p>Start Date: {y.start_date}</p>
                <p>End Date: {y.end_date}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Section Modal */}
      <Modal
        isOpen={isAddSectionOpen}
        onClose={() => setIsAddSectionOpen(false)}
        title="Add New Section"
        maxWidth="md"
      >
        <form onSubmit={handleCreateSection} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Class</label>
            <select
              value={newSection.classroom}
              onChange={(e) => setNewSection({ ...newSection, classroom: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
              required
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en} ({c.name_bn})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Section Name"
            placeholder="e.g. Padma, Meghna, Jamuna, Surma"
            value={newSection.name}
            onChange={(e) => setNewSection({ ...newSection, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Shift</label>
              <select
                value={newSection.shift}
                onChange={(e) => setNewSection({ ...newSection, shift: e.target.value as any })}
                className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
              >
                <option value="MORNING">Morning Shift (প্রভাতী)</option>
                <option value="DAY">Day Shift (দিবা)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Medium</label>
              <select
                value={newSection.medium}
                onChange={(e) => setNewSection({ ...newSection, medium: e.target.value as any })}
                className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900"
              >
                <option value="BANGLA_MEDIUM">Bangla Medium</option>
                <option value="ENGLISH_VERSION">English Version</option>
              </select>
            </div>
          </div>
          <Input
            label="Room Number"
            placeholder="e.g. 301"
            value={newSection.room_number}
            onChange={(e) => setNewSection({ ...newSection, room_number: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setIsAddSectionOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Section</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
