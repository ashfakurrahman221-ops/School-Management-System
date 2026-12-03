"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { ClassRoom, AcademicYear, School } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GraduationCap, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";

export default function PublicAdmissionApplyPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [classrooms, setClassrooms] = useState<ClassRoom[]>([]);
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submittedAppNo, setSubmittedAppNo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    school_id: "",
    academic_year_id: "",
    classroom_id: "",
    applicant_name_en: "",
    applicant_name_bn: "",
    gender: "MALE",
    date_of_birth: "2014-01-01",
    birth_certificate_no: "",
    religion: "ISLAM",
    blood_group: "A+",
    father_name_en: "",
    father_name_bn: "",
    father_phone: "",
    mother_name_en: "",
    mother_name_bn: "",
    guardian_phone: "",
    present_address: "",
    previous_school_name: "",
  });

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [schRes, clsRes, yrRes] = await Promise.all([
          api.get("/schools/"),
          api.get("/academics/classes/"),
          api.get("/academics/years/"),
        ]);
        const schList = schRes.data.results || schRes.data;
        const clsList = clsRes.data.results || clsRes.data;
        const yrList = yrRes.data.results || yrRes.data;

        setSchools(schList);
        setClassrooms(clsList);
        setYears(yrList);

        if (schList.length > 0) setFormData((prev) => ({ ...prev, school_id: schList[0].id }));
        if (clsList.length > 0) setFormData((prev) => ({ ...prev, classroom_id: clsList[0].id }));
        if (yrList.length > 0) setFormData((prev) => ({ ...prev, academic_year_id: yrList[0].id }));
      } catch (err) {
        console.error("Failed to load metadata", err);
      } finally {
        setLoading(false);
      }
    };
    loadMetadata();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await api.post("/admissions/applications/", {
        school: formData.school_id,
        academic_year: formData.academic_year_id,
        classroom: formData.classroom_id,
        applicant_name_en: formData.applicant_name_en,
        applicant_name_bn: formData.applicant_name_bn,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth,
        birth_certificate_no: formData.birth_certificate_no,
        religion: formData.religion,
        blood_group: formData.blood_group,
        father_name_en: formData.father_name_en,
        father_name_bn: formData.father_name_bn,
        father_phone: formData.father_phone,
        mother_name_en: formData.mother_name_en,
        mother_name_bn: formData.mother_name_bn,
        guardian_phone: formData.guardian_phone,
        present_address: formData.present_address,
        previous_school_name: formData.previous_school_name,
      });

      setSubmittedAppNo(res.data.application_no);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Submission failed. Please check all required fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedAppNo) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900 text-white">
        <div className="max-w-md w-full bg-slate-800 p-8 rounded-3xl text-center space-y-4 border border-slate-700">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">Application Submitted Successfully!</h2>
          <p className="text-xs text-slate-300">
            Please note down your unique Application Reference Number for tracking:
          </p>
          <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/50 text-emerald-400 font-mono text-xl font-black">
            {submittedAppNo}
          </div>
          <p className="text-xs text-slate-400">
            An SMS confirmation will also be dispatched to {formData.guardian_phone}.
          </p>
          <div className="flex gap-2 pt-4">
            <Link href="/admissions/track" className="flex-1">
              <Button className="w-full">Track Application</Button>
            </Link>
            <Link href="/login" className="flex-1">
              <Button variant="outline" className="w-full">Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-600 text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">
                Online Student Admission Form
              </h1>
              <p className="text-xs text-slate-500">Government of Bangladesh Curriculum (NCTB Class 1 to 10)</p>
            </div>
          </div>
          <Link href="/login">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Sign In
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Institution & Grade Selection */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Applying for Class
              </label>
              <select
                value={formData.classroom_id}
                onChange={(e) => setFormData({ ...formData, classroom_id: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                required
              >
                {classrooms.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name_en} ({cls.name_bn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Academic Year
              </label>
              <select
                value={formData.academic_year_id}
                onChange={(e) => setFormData({ ...formData, academic_year_id: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                required
              >
                {years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name} {y.is_current ? "(Current Session)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Student Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              1. Student Basic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Candidate Name (English)"
                placeholder="e.g. Tanvir Ahmed"
                value={formData.applicant_name_en}
                onChange={(e) => setFormData({ ...formData, applicant_name_en: e.target.value })}
                required
              />
              <Input
                label="শিক্ষার্থীর নাম (বাংলায়)"
                placeholder="e.g. তানভীর আহমেদ"
                value={formData.applicant_name_bn}
                onChange={(e) => setFormData({ ...formData, applicant_name_bn: e.target.value })}
              />
              <Input
                label="Date of Birth"
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                required
              />
              <Input
                label="Digital 17-digit Birth Certificate No"
                placeholder="e.g. 2012269251200XXXX"
                value={formData.birth_certificate_no}
                onChange={(e) => setFormData({ ...formData, birth_certificate_no: e.target.value })}
              />
            </div>
          </div>

          {/* Guardian Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              2. Parents & Guardian Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Father's Name (English)"
                placeholder="e.g. Kamal Hossain"
                value={formData.father_name_en}
                onChange={(e) => setFormData({ ...formData, father_name_en: e.target.value })}
                required
              />
              <Input
                label="Mother's Name (English)"
                placeholder="e.g. Salma Khatun"
                value={formData.mother_name_en}
                onChange={(e) => setFormData({ ...formData, mother_name_en: e.target.value })}
                required
              />
              <Input
                label="Primary Contact Mobile (for SMS alerts)"
                placeholder="e.g. 017XXXXXXXX"
                value={formData.guardian_phone}
                onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                required
              />
              <Input
                label="Present Address"
                placeholder="e.g. House 12, Road 4, Dhanmondi, Dhaka"
                value={formData.present_address}
                onChange={(e) => setFormData({ ...formData, present_address: e.target.value })}
                required
              />
            </div>
          </div>

          <Button type="submit" isLoading={isSubmitting} className="w-full h-12 text-sm font-bold">
            Submit Online Admission Application
          </Button>
        </form>
      </div>
    </div>
  );
}
