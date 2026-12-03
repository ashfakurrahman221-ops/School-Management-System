"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import { api } from "@/lib/api";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatBDT, formatDate, getGradeBadgeClass } from "@/lib/utils";
import {
  Users,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  UserPlus,
  Award,
  BellRing,
  BookOpen,
  ArrowUpRight,
  Clock,
  AlertTriangle,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/reports/dashboard/");
        setData(response.data);
      } catch (err) {
        console.error("Failed to load dashboard statistics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const role = user?.role || "STUDENT";

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-slate-900 text-white shadow-lg shadow-emerald-700/10">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md">
            {user?.school_name || "EduManage BD"}
          </span>
          <h2 className="text-2xl font-black mt-2">
            {t("welcomeBack")}, {user?.first_name} {user?.last_name}!
          </h2>
          <p className="text-xs text-emerald-100 mt-0.5">
            {t("role")}: <span className="font-semibold text-white">{user?.role_display}</span> • {t("academicYear")} 2026
          </p>
        </div>
        <div className="flex items-center gap-2">
          {["SUPER_ADMIN", "SCHOOL_ADMIN"].includes(role) && (
            <Link href="/admissions">
              <Button variant="secondary" size="sm" className="font-bold">
                <UserPlus className="w-4 h-4 mr-1.5" /> {t("admissions")}
              </Button>
            </Link>
          )}
          {["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"].includes(role) && (
            <Link href="/attendance/daily">
              <Button size="sm" className="bg-white text-emerald-700 hover:bg-emerald-50 font-bold">
                <CalendarCheck className="w-4 h-4 mr-1.5" /> {t("rollCall")}
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* ADMIN & ACCOUNTANT VIEW */}
      {(role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "ACCOUNTANT") && data && (
        <>
          {/* Key Metric Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title={t("activeStudents")}
              value={data.overview?.total_students ?? 0}
              subtext={t("enrolledAcross")}
              icon={<Users className="w-6 h-6" />}
              color="emerald"
            />
            <StatCard
              title={t("activeTeachers")}
              value={data.overview?.total_teachers ?? 0}
              subtext={t("facultyMembers")}
              icon={<GraduationCap className="w-6 h-6" />}
              color="blue"
            />
            <StatCard
              title={t("attendanceToday")}
              value={data.attendance_today?.attendance_rate ?? "0%"}
              subtext={`${data.attendance_today?.present ?? 0} ${t("present")} / ${data.attendance_today?.total_marked ?? 0}`}
              icon={<CalendarCheck className="w-6 h-6" />}
              color="amber"
            />
            <StatCard
              title={t("feesCollected")}
              value={formatBDT(data.finance?.total_collected)}
              subtext={`${t("due")}: ${formatBDT(data.finance?.total_due)}`}
              icon={<CreditCard className="w-6 h-6" />}
              color="purple"
            />
          </div>

          {/* Quick Actions & Finance Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>{t("financialOverview")}</CardTitle>
                <CardDescription>Academic collection performance in Bangladeshi Taka (৳ BDT)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                  <div>
                    <p className="text-xs text-slate-500 font-medium">{t("totalBilled")}</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatBDT(data.finance?.total_billed)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">{t("totalCollected")}</p>
                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatBDT(data.finance?.total_collected)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">{t("due")}</p>
                    <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{formatBDT(data.finance?.total_due)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Link href="/finance">
                    <Button variant="outline" size="sm">
                      <CreditCard className="w-4 h-4 mr-1.5" /> Manage Invoices & Payments
                    </Button>
                  </Link>
                  <Link href="/exams">
                    <Button variant="outline" size="sm">
                      <Award className="w-4 h-4 mr-1.5" /> Tabulation Sheet & GPA 5.0
                    </Button>
                  </Link>
                  <Link href="/notifications">
                    <Button variant="outline" size="sm">
                      <BellRing className="w-4 h-4 mr-1.5" /> Dispatch Bengali SMS
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pending Admissions</CardTitle>
                <CardDescription>Applications waiting for review</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                      {data.admissions?.pending_applications ?? 0}
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-300 font-medium">Online Applications</p>
                  </div>
                  <Link href="/admissions">
                    <Button size="sm" className="font-bold">
                      Review <ArrowUpRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* TEACHER VIEW */}
      {role === "TEACHER" && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Homeroom & Assigned Classes</CardTitle>
              <CardDescription>Section guidance and daily tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.homeroom_section ? (
                <div className="p-5 rounded-2xl border bg-slate-50 dark:bg-slate-800/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {data.homeroom_section.class_name} - {data.homeroom_section.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Total Enrolled: {data.homeroom_section.student_count} Students
                      </p>
                    </div>
                    <Badge variant="success">Class Teacher</Badge>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Link href={`/attendance/daily?section=${data.homeroom_section.id}`}>
                      <Button size="sm">
                        <CalendarCheck className="w-4 h-4 mr-1.5" /> Take Attendance
                      </Button>
                    </Link>
                    <Link href={`/exams?section=${data.homeroom_section.id}`}>
                      <Button variant="outline" size="sm">
                        <Award className="w-4 h-4 mr-1.5" /> Enter Marks
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No homeroom section currently assigned.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notice Board</CardTitle>
              <CardDescription>Recent institution announcements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.recent_notices?.map((n: any) => (
                  <div key={n.id} className="p-3 rounded-xl border text-xs space-y-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{n.title}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(n.created_at)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* STUDENT & PARENT VIEW */}
      {(role === "STUDENT" || role === "PARENT") && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Academic & Result Overview</CardTitle>
              <CardDescription>Latest exam term GPA and marks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.latest_result ? (
                <div className="p-5 rounded-2xl border bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      {data.latest_result.exam_name}
                    </p>
                    <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">
                      GPA {data.latest_result.summary?.gpa}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Total Marks Obtained: {data.latest_result.summary?.total_obtained}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-4 py-2 text-xl font-black rounded-xl border ${getGradeBadgeClass(data.latest_result.summary?.letter_grade)}`}>
                      {data.latest_result.summary?.letter_grade}
                    </span>
                    <p className="text-[11px] font-bold text-slate-500 mt-1">
                      {data.latest_result.summary?.is_passed ? "PASSED" : "FAILED"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 border rounded-2xl">
                  No exam results published yet for this term.
                </div>
              )}

              <div className="p-4 rounded-2xl border flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Fee Status</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {data.finance?.total_due === 0 ? "All Fees Paid" : `Outstanding Due: ${formatBDT(data.finance?.total_due)}`}
                  </p>
                </div>
                <Link href="/finance">
                  <Button size="sm" variant={data.finance?.total_due === 0 ? "outline" : "primary"}>
                    View Invoices
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>School Notices</CardTitle>
              <CardDescription>Circulars and exam schedules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.recent_notices?.map((n: any) => (
                  <div key={n.id} className="p-3 rounded-xl border text-xs space-y-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{n.title}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(n.created_at)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
