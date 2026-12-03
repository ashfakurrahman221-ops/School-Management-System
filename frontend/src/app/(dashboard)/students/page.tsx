"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { StudentProfile, Section, ClassRoom } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { getStatusBadgeClass } from "@/lib/utils";
import {
  Users,
  Search,
  Plus,
  Filter,
  Eye,
  FileText,
  CreditCard,
  Printer,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  
  // Modals
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [isIdCardOpen, setIsIdCardOpen] = useState<boolean>(false);
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);

  // Add Student Form State
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    bangla_name: "",
    phone: "",
    password: "Student@123",
    father_name_en: "",
    mother_name_en: "",
    guardian_phone: "",
    section_id: "",
    roll_number: 1,
    admission_number: "",
    gender: "MALE",
    blood_group: "A+",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      let url = `/students/profiles/?`;
      if (search) url += `search=${encodeURIComponent(search)}&`;
      if (selectedSection) url += `enrollments__section=${selectedSection}&`;
      const res = await api.get(url);
      setStudents(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load students", err);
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
    fetchStudents();
  }, [search, selectedSection]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      await api.post("/students/profiles/direct-enroll/", {
        username: formData.username,
        password: formData.password,
        first_name: formData.first_name,
        bangla_name: formData.bangla_name,
        father_name_en: formData.father_name_en,
        mother_name_en: formData.mother_name_en,
        guardian_phone: formData.guardian_phone,
        section_id: formData.section_id,
        roll_number: Number(formData.roll_number),
        admission_number: formData.admission_number,
        gender: formData.gender,
        blood_group: formData.blood_group,
      });

      setIsAddOpen(false);
      setFormData({
        username: "",
        first_name: "",
        last_name: "",
        bangla_name: "",
        phone: "",
        password: "Student@123",
        father_name_en: "",
        mother_name_en: "",
        guardian_phone: "",
        section_id: "",
        roll_number: 1,
        admission_number: "",
        gender: "MALE",
        blood_group: "A+",
      });
      fetchStudents();
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        (err.response?.data?.errors
          ? Object.entries(err.response.data.errors)
              .map(([f, m]) => `${f}: ${Array.isArray(m) ? m.join(", ") : m}`)
              .join(" | ")
          : "Failed to create student. Please verify all fields.");
      setFormError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" /> Student Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage profiles, roll numbers, and academic enrollments (Class 1 - 10)
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="font-bold">
          <Plus className="w-4 h-4 mr-1.5" /> Enroll New Student
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, roll number, or admission ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Classes & Sections</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.classroom_name} - {s.name} ({s.shift_display})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Students Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                <th className="p-4">Roll</th>
                <th className="p-4">Student Details</th>
                <th className="p-4">Admission ID</th>
                <th className="p-4">Class & Section</th>
                <th className="p-4">Father / Guardian</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">
                    Loading student records...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">
                    No students found matching your search.
                  </td>
                </tr>
              ) : (
                students.map((std) => (
                  <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-black text-slate-900 dark:text-slate-100 text-sm">
                      {std.current_enrollment?.roll_number ?? "-"}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold flex items-center justify-center text-xs">
                          {std.user_details?.first_name?.[0] || "S"}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                            {std.user_details?.first_name} {std.user_details?.last_name}
                          </p>
                          {std.user_details?.bangla_name && (
                            <p className="text-[11px] text-slate-500 font-medium">
                              {std.user_details.bangla_name}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-slate-600 dark:text-slate-400">
                      {std.admission_number}
                    </td>
                    <td className="p-4 font-medium text-slate-700 dark:text-slate-300">
                      {std.current_enrollment ? (
                        <span>
                          {std.current_enrollment.classroom_name} • {std.current_enrollment.section_name}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {std.father_name_en || "N/A"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {std.user_details?.phone || "-"}
                      </p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(std.status)}`}>
                        {std.status_display}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedStudent(std);
                          setIsDetailOpen(true);
                        }}
                        title="View Full Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedStudent(std);
                          setIsIdCardOpen(true);
                        }}
                        title="Print Student ID Card"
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

      {/* Student Details Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Student Comprehensive Dossier"
        description="Detailed personal, guardian, and institutional enrollment records"
        maxWidth="lg"
      >
        {selectedStudent && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white font-extrabold flex items-center justify-center text-lg">
                {selectedStudent.user_details?.first_name?.[0] || "S"}
              </div>
              <div>
                <h4 className="text-base font-black text-slate-900 dark:text-slate-100">
                  {selectedStudent.user_details?.first_name} {selectedStudent.user_details?.last_name}
                </h4>
                <p className="text-emerald-700 dark:text-emerald-300 font-medium">
                  {selectedStudent.user_details?.bangla_name} • Admission ID: {selectedStudent.admission_number}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl border bg-slate-50 dark:bg-slate-800/40">
              <div>
                <span className="text-slate-500 font-medium">Class & Section:</span>
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  {selectedStudent.current_enrollment?.classroom_name} - {selectedStudent.current_enrollment?.section_name}
                </p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Class Roll:</span>
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  #{selectedStudent.current_enrollment?.roll_number}
                </p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Board Registration No:</span>
                <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">
                  {selectedStudent.board_registration_no || "N/A (Primary/Junior)"}
                </p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Blood Group:</span>
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  {selectedStudent.user_details?.profile?.blood_group || "Not Recorded"}
                </p>
              </div>
            </div>

            <div className="space-y-2 p-4 rounded-xl border">
              <h5 className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[10px]">
                Parents & Guardian Contact
              </h5>
              <div className="grid grid-cols-2 gap-2 text-slate-700 dark:text-slate-300">
                <p><strong>Father:</strong> {selectedStudent.father_name_en} ({selectedStudent.father_name_bn})</p>
                <p><strong>Occupation:</strong> {selectedStudent.father_occupation || "-"}</p>
                <p><strong>Mother:</strong> {selectedStudent.mother_name_en} ({selectedStudent.mother_name_bn})</p>
                <p><strong>Emergency Mobile:</strong> {selectedStudent.user_details?.profile?.emergency_contact_phone || selectedStudent.user_details?.phone || "-"}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Printable Student ID Card Modal */}
      <Modal
        isOpen={isIdCardOpen}
        onClose={() => setIsIdCardOpen(false)}
        title="Official Student Identity Card"
        maxWidth="md"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl border-2 border-emerald-600 bg-gradient-to-b from-emerald-50 to-white dark:from-slate-900 dark:to-slate-950 text-center shadow-lg relative print-container">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-emerald-600 text-white">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                  {selectedStudent.school_name || "DHAKA MODEL HIGH SCHOOL"}
                </h3>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-4">STUDENT IDENTITY CARD</p>

              <div className="w-20 h-20 rounded-full bg-emerald-600 text-white font-black text-2xl flex items-center justify-center mx-auto mb-3 border-4 border-white shadow-md">
                {selectedStudent.user_details?.first_name?.[0] || "S"}
              </div>

              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                {selectedStudent.user_details?.first_name} {selectedStudent.user_details?.last_name}
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                {selectedStudent.user_details?.bangla_name}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-left text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Class & Section</span>
                  <p className="font-bold">{selectedStudent.current_enrollment?.classroom_name} ({selectedStudent.current_enrollment?.section_name})</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Roll Number</span>
                  <p className="font-bold">#{selectedStudent.current_enrollment?.roll_number}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Admission ID</span>
                  <p className="font-bold font-mono">{selectedStudent.admission_number}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Blood Group</span>
                  <p className="font-bold text-rose-600">{selectedStudent.user_details?.profile?.blood_group || "A+"}</p>
                </div>
              </div>
            </div>

            <Button onClick={() => window.print()} className="w-full font-bold">
              <Printer className="w-4 h-4 mr-1.5" /> Print ID Card
            </Button>
          </div>
        )}
      </Modal>

      {/* Add Student Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Direct Student Enrollment"
        description="Register an active student account, profile, and class enrollment"
        maxWidth="xl"
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Username"
              placeholder="e.g. std_rahim"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
            <Input
              label="Admission ID"
              placeholder="e.g. ADM-2026-089"
              value={formData.admission_number}
              onChange={(e) => setFormData({ ...formData, admission_number: e.target.value })}
            />
            <Input
              label="Full Name (English)"
              placeholder="e.g. Rahim Uddin"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
            />
            <Input
              label="Full Name (বাংলায়)"
              placeholder="e.g. রহিম উদ্দিন"
              value={formData.bangla_name}
              onChange={(e) => setFormData({ ...formData, bangla_name: e.target.value })}
            />
            <Input
              label="Father's Name"
              placeholder="e.g. Jalal Uddin"
              value={formData.father_name_en}
              onChange={(e) => setFormData({ ...formData, father_name_en: e.target.value })}
              required
            />
            <Input
              label="Mother's Name"
              placeholder="e.g. Rasheda Begum"
              value={formData.mother_name_en}
              onChange={(e) => setFormData({ ...formData, mother_name_en: e.target.value })}
              required
            />
            <Input
              label="Guardian Mobile Phone"
              placeholder="e.g. 017XXXXXXXX"
              value={formData.guardian_phone}
              onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
              required
            />
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Allocate Section
              </label>
              <select
                value={formData.section_id}
                onChange={(e) => setFormData({ ...formData, section_id: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                required
              >
                <option value="">Select Class & Section</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.classroom_name} - {sec.name} ({sec.shift_display})
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Class Roll Number"
              type="number"
              min={1}
              value={formData.roll_number}
              onChange={(e) => setFormData({ ...formData, roll_number: Number(e.target.value) })}
              required
            />
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Blood Group</label>
              <select
                value={formData.blood_group}
                onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Complete Enrollment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
