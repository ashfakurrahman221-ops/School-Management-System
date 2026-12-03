"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { StaffProfile } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatBDT, formatDate, getStatusBadgeClass } from "@/lib/utils";
import { UserCheck, Search, Plus, GraduationCap, AlertCircle } from "lucide-react";

export default function TeachersPage() {
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    username: "",
    password: "Teacher@123",
    first_name: "",
    last_name: "",
    bangla_name: "",
    email: "",
    phone: "",
    employee_id: "",
    designation: "ASSISTANT_TEACHER",
    department: "Science",
    qualification: "B.Sc (Hons), M.Sc, B.Ed",
    basic_salary: "35000.00",
  });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      let url = "/staff/?";
      if (search) url += `search=${encodeURIComponent(search)}`;
      const res = await api.get(url);
      setStaffList(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to load staff", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [search]);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      // 1. Create User
      const userRes = await api.post("/auth/users/", {
        username: formData.username,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        bangla_name: formData.bangla_name,
        email: formData.email,
        phone: formData.phone,
        role: formData.designation === "HEADMASTER" ? "SCHOOL_ADMIN" : "TEACHER",
      });

      // 2. Create Staff Profile
      await api.post("/staff/", {
        user: userRes.data.id,
        employee_id: formData.employee_id || `EMP-${Date.now().toString().slice(-4)}`,
        designation: formData.designation,
        department: formData.department,
        qualification: formData.qualification,
        basic_salary: formData.basic_salary,
        status: "ACTIVE",
      });

      setIsAddOpen(false);
      fetchStaff();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || "Failed to create staff member.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-emerald-600" /> Faculty & Staff Roster
          </h1>
          <p className="text-xs text-slate-500">
            Headmaster, Senior Teachers, Assistant Teachers, and Administrative personnel
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="font-bold">
          <Plus className="w-4 h-4 mr-1.5" /> Appoint New Teacher
        </Button>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by faculty name, designation, or Employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </Card>

      {/* Staff Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                <th className="p-4">Employee ID</th>
                <th className="p-4">Faculty Member</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Department</th>
                <th className="p-4">Qualification</th>
                <th className="p-4">Monthly Basic</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">Loading faculty records...</td>
                </tr>
              ) : staffList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">No staff members found.</td>
                </tr>
              ) : (
                staffList.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {st.employee_id}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {st.user_details?.first_name} {st.user_details?.last_name}
                      </p>
                      {st.user_details?.bangla_name && (
                        <p className="text-[11px] text-slate-500">{st.user_details.bangla_name}</p>
                      )}
                      <p className="text-[11px] text-slate-400">{st.user_details?.phone || st.user_details?.email}</p>
                    </td>
                    <td className="p-4 font-semibold text-emerald-700 dark:text-emerald-400">
                      {st.designation_display}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">
                      {st.department || "General"}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 truncate max-w-xs">
                      {st.qualification || "B.Ed"}
                    </td>
                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                      {formatBDT(st.basic_salary)}
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(st.status)}`}>
                        {st.status_display}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Staff Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Appoint Faculty or Staff Member"
        description="Register employment profile and system access credentials"
        maxWidth="lg"
      >
        <form onSubmit={handleAddStaff} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Username"
              placeholder="e.g. teacher_karim"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
            <Input
              label="Employee ID"
              placeholder="e.g. EMP-2026-009"
              value={formData.employee_id}
              onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
            />
            <Input
              label="Full Name (English)"
              placeholder="e.g. Karim Ahmed"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
            />
            <Input
              label="Full Name (বাংলায়)"
              placeholder="e.g. করিম আহমেদ"
              value={formData.bangla_name}
              onChange={(e) => setFormData({ ...formData, bangla_name: e.target.value })}
            />
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Designation
              </label>
              <select
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="HEADMASTER">Headmaster / Principal</option>
                <option value="ASSISTANT_HEADMASTER">Assistant Headmaster</option>
                <option value="SENIOR_TEACHER">Senior Teacher</option>
                <option value="ASSISTANT_TEACHER">Assistant Teacher</option>
                <option value="LECTURER">Lecturer</option>
                <option value="ACCOUNTANT">Accountant</option>
                <option value="LIBRARIAN">Librarian</option>
              </select>
            </div>
            <Input
              label="Department"
              placeholder="e.g. Science, Mathematics"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            />
            <Input
              label="Basic Salary (৳ BDT)"
              type="number"
              placeholder="35000"
              value={formData.basic_salary}
              onChange={(e) => setFormData({ ...formData, basic_salary: e.target.value })}
              required
            />
            <Input
              label="Phone Number"
              placeholder="018XXXXXXXX"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Appoint Faculty
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
