"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { formatBDT } from "@/lib/utils";
import { BarChart3, TrendingUp, Users, CalendarCheck, CreditCard } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function ReportsPage() {
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/reports/dashboard/");
        setDashboardData(res.data);
      } catch (err) {
        console.error("Failed to load reports", err);
      }
    };
    load();
  }, []);

  // Sample data for Recharts
  const attendanceByClass = [
    { grade: "Class 1", rate: 94 },
    { grade: "Class 2", rate: 91 },
    { grade: "Class 3", rate: 89 },
    { grade: "Class 4", rate: 93 },
    { grade: "Class 5", rate: 96 },
    { grade: "Class 6", rate: 88 },
    { grade: "Class 7", rate: 86 },
    { grade: "Class 8", rate: 92 },
    { grade: "Class 9", rate: 90 },
    { grade: "Class 10", rate: 95 },
  ];

  const gradeDistribution = [
    { name: "GPA 5.00 (A+)", value: 35, color: "#10b981" },
    { name: "Grade A (4.00)", value: 45, color: "#06b6d4" },
    { name: "Grade A- (3.50)", value: 25, color: "#3b82f6" },
    { name: "Grade B (3.00)", value: 15, color: "#f59e0b" },
    { name: "Grade C/D", value: 8, color: "#f97316" },
    { name: "Failed (F)", value: 2, color: "#ef4444" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-emerald-600" /> Institutional Analytics & Reports
        </h1>
        <p className="text-xs text-slate-500">
          Executive visualizations for attendance rates, fee recoveries, and GPA 5.0 distributions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance by Class */}
        <Card className="p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Attendance Performance by Class</CardTitle>
            <CardDescription>Daily present percentage across Class 1 to 10</CardDescription>
          </CardHeader>
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByClass}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="grade" textAnchor="end" tick={{ fontSize: 11 }} />
                <YAxis unit="%" domain={[70, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => [`${value}%`, "Attendance Rate"]} />
                <Bar dataKey="rate" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Grade Distribution */}
        <Card className="p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Bangladesh Education Board Grade Spread</CardTitle>
            <CardDescription>GPA 5.0 to F distribution for recent examinations</CardDescription>
          </CardHeader>
          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gradeDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={50}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%`}
                >
                  {gradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
