"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Section } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Printer, Calendar } from "lucide-react";

export default function TimetablePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>("");

  useEffect(() => {
    const fetchSections = async () => {
      try {
        const res = await api.get("/academics/sections/");
        const list = res.data.results || res.data;
        setSections(list);
        if (list.length > 0) setSelectedSection(list[0].id);
      } catch (err) {
        console.error("Failed to load sections", err);
      }
    };
    fetchSections();
  }, []);

  const days = [
    { key: "SATURDAY", label: "Saturday (শনিবার)" },
    { key: "SUNDAY", label: "Sunday (রবিবার)" },
    { key: "MONDAY", label: "Monday (সোমবার)" },
    { key: "TUESDAY", label: "Tuesday (মঙ্গলবার)" },
    { key: "WEDNESDAY", label: "Wednesday (বুধবার)" },
    { key: "THURSDAY", label: "Thursday (বৃহস্পতিবার)" },
  ];

  const periods = [
    { period: 1, time: "08:30 - 09:15 AM", subject: "Bangla 1st", teacher: "A. Rahim", room: "301" },
    { period: 2, time: "09:15 - 10:00 AM", subject: "English 1st", teacher: "K. Ahmed", room: "301" },
    { period: 3, time: "10:00 - 10:45 AM", subject: "Mathematics", teacher: "M. Rahman", room: "301" },
    { period: 4, time: "10:45 - 11:30 AM", subject: "General Science", teacher: "N. Khatun", room: "Lab 2" },
    { period: 5, time: "12:00 - 12:45 PM", subject: "ICT", teacher: "H. Kabir", room: "Comp Lab" },
    { period: 6, time: "12:45 - 01:30 PM", subject: "BGS", teacher: "S. Begum", room: "301" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Clock className="w-6 h-6 text-emerald-600" /> Class Routine & Timetable
          </h1>
          <p className="text-xs text-slate-500">
            Weekly 6-day academic period schedules (Saturday to Thursday)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-bold"
          >
            {sections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.classroom_name} - {sec.name} ({sec.shift_display})
              </option>
            ))}
          </select>
          <Button onClick={() => window.print()} variant="outline" size="sm" className="font-bold">
            <Printer className="w-4 h-4 mr-1.5" /> Print Routine
          </Button>
        </div>
      </div>

      <div className="space-y-4 print-container">
        {days.map((d) => (
          <Card key={d.key} className="p-4 space-y-3">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> {d.label}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {periods.map((p) => (
                <div key={p.period} className="p-3 rounded-xl border bg-slate-50 dark:bg-slate-800/40 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-bold">Period {p.period}</span>
                    <span>{p.time.split(" ")[0]}</span>
                  </div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">{p.subject}</p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">{p.teacher}</p>
                  <p className="text-[10px] text-slate-500">Room: {p.room}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
