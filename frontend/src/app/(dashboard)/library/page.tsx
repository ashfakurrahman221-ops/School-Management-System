"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BookMarked, Bus, Plus, Search, BookOpen } from "lucide-react";

export default function LibraryAndTransportPage() {
  const [activeTab, setActiveTab] = useState<"library" | "loans" | "transport">("library");

  const sampleBooks = [
    { id: "1", accession_no: "LIB-1001", title: "বাংলা সাহিত্যের ইতিহাস", author: "ড. মুহম্মদ শহীদুল্লাহ্", category: "Literature", available: 12 },
    { id: "2", accession_no: "LIB-1002", title: "Higher Secondary Physics", author: "Dr. Shahjahan Tapan", category: "Science", available: 8 },
    { id: "3", accession_no: "LIB-1003", title: "English Grammar & Composition", author: "Wren & Martin", category: "Language", available: 15 },
    { id: "4", accession_no: "LIB-1004", title: "বঙ্গবন্ধুর অসমাপ্ত আত্মজীবনী", author: "শেখ মুজিবুর রহমান", category: "History", available: 20 },
  ];

  const sampleVehicles = [
    { id: "1", route: "Dhanmondi - Mirpur 10", vehicle_no: "Dhaka Metro-Cha 11-2098", driver: "Mohammad Ali", driver_phone: "01722334455", capacity: 36 },
    { id: "2", route: "Uttara - Mohakhali - School", vehicle_no: "Dhaka Metro-Cha 14-8890", driver: "Abdul Malek", driver_phone: "01822334466", capacity: 40 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <BookMarked className="w-6 h-6 text-emerald-600" /> Library & Fleet Logistics
          </h1>
          <p className="text-xs text-slate-500">
            Book catalog, student borrowing records, and school transport routes
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-200/60 dark:bg-slate-900 border max-w-fit">
        <button
          onClick={() => setActiveTab("library")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "library"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <BookOpen className="w-4 h-4" /> Book Catalog
        </button>
        <button
          onClick={() => setActiveTab("transport")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "transport"
              ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Bus className="w-4 h-4" /> Transport & School Buses
        </button>
      </div>

      {activeTab === "library" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100/75 dark:bg-slate-800/60 border-b font-bold uppercase text-[10px]">
                  <th className="p-4">Accession No</th>
                  <th className="p-4">Book Title</th>
                  <th className="p-4">Author</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Available Copies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sampleBooks.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-emerald-600">{b.accession_no}</td>
                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{b.title}</td>
                    <td className="p-4 font-medium">{b.author}</td>
                    <td className="p-4">{b.category}</td>
                    <td className="p-4 font-bold text-emerald-600">{b.available} In Stock</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "transport" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sampleVehicles.map((v) => (
            <Card key={v.id} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{v.route}</h3>
                <Badge variant="info">Capacity: {v.capacity}</Badge>
              </div>
              <div className="pt-2 border-t text-xs space-y-1">
                <p><strong>Registration:</strong> {v.vehicle_no}</p>
                <p><strong>Driver:</strong> {v.driver} ({v.driver_phone})</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
