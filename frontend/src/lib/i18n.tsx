"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "bn";

const translations: Record<string, { en: string; bn: string }> = {
  // Navigation & Core Menu
  dashboard: { en: "Dashboard", bn: "ড্যাশবোর্ড" },
  students: { en: "Students", bn: "শিক্ষার্থী" },
  teachers: { en: "Teachers & Staff", bn: "শিক্ষক ও কর্মকর্তা" },
  parents: { en: "Parents / Guardians", bn: "অভিভাবকবৃন্দ" },
  admissions: { en: "Admissions", bn: "ভর্তি কার্যক্রম" },
  academics: { en: "Academics", bn: "শিক্ষা কার্যক্রম" },
  attendance: { en: "Attendance", bn: "দৈনিক উপস্থিতি" },
  examinations: { en: "Examinations", bn: "পরীক্ষা ও ফলাফল" },
  feesAccounting: { en: "Fees & Billing", bn: "বেতন ও হিসাব" },
  timetable: { en: "Class Routine", bn: "ক্লাস রুটিন" },
  library: { en: "Library", bn: "গ্রন্থাগার" },
  transport: { en: "Transport", bn: "পরিবহন" },
  notifications: { en: "Notice & SMS", bn: "নোটিশ ও এসএমএস" },
  reports: { en: "Reports & Analytics", bn: "প্রতিবেদন ও বিশ্লেষণ" },
  settings: { en: "System Settings", bn: "সেটিংস" },
  logout: { en: "Sign Out", bn: "লগআউট" },
  profile: { en: "My Profile", bn: "আমার প্রোফাইল" },

  // Auth & Login
  loginTitle: { en: "Sign In to Your Account", bn: "আপনার একাউন্টে প্রবেশ করুন" },
  loginSubtitle: { en: "Enterprise School & Student Management System", bn: "বিদ্যালয় ও শিক্ষার্থী ব্যবস্থাপনা পদ্ধতি" },
  usernameLabel: { en: "Username / Mobile / Email", bn: "ইউজারনেম / মোবাইল / ইমেইল" },
  usernamePlaceholder: { en: "e.g. headmaster or 017xxxxxxxx", bn: "যেমন: headmaster অথবা মোবাইল" },
  passwordLabel: { en: "Password", bn: "পাসওয়ার্ড" },
  signInButton: { en: "Sign In", bn: "লগইন করুন" },
  signingIn: { en: "Authenticating...", bn: "যাচাই করা হচ্ছে..." },
  demoRoleTitle: { en: "Instant 1-Click Demo Login", bn: "১-ক্লিকে ডেমো লগইন করুন" },
  forgotPassword: { en: "Forgot Password?", bn: "পাসওয়ার্ড ভুলে গেছেন?" },
  applyAdmission: { en: "Online Admission Form", bn: "অনলাইন ভর্তি ফরম" },
  wantToApply: { en: "Want to apply for admission?", bn: "ভর্তির জন্য আবেদন করতে চান?" },

  // Common UI Actions & Filters
  search: { en: "Search...", bn: "অনুসন্ধান..." },
  add: { en: "Add New", bn: "নতুন যুক্ত করুন" },
  export: { en: "Export", bn: "রপ্তানি" },
  print: { en: "Print", bn: "প্রিন্ট করুন" },
  filter: { en: "Filter", bn: "ফিল্টার" },
  status: { en: "Status", bn: "অবস্থা" },
  action: { en: "Action", bn: "অ্যাকশন" },
  actions: { en: "Actions", bn: "পদক্ষেপ" },
  save: { en: "Save Changes", bn: "সংরক্ষণ করুন" },
  cancel: { en: "Cancel", bn: "বাতিল" },
  delete: { en: "Delete", bn: "মুছুন" },
  edit: { en: "Edit", bn: "সম্পাদনা" },
  view: { en: "View Details", bn: "বিস্তারিত দেখুন" },
  submit: { en: "Submit", bn: "জমা দিন" },
  download: { en: "Download", bn: "ডাউনলোড" },
  refresh: { en: "Refresh", bn: "রিফ্রেশ" },
  all: { en: "All", bn: "সকল" },
  close: { en: "Close", bn: "বন্ধ করুন" },
  confirm: { en: "Confirm", bn: "নিশ্চিত করুন" },

  // Academic Terms
  roll: { en: "Roll", bn: "রোল" },
  rollNumber: { en: "Roll No", bn: "রোল নম্বর" },
  class: { en: "Class", bn: "শ্রেণি" },
  section: { en: "Section", bn: "শাখা" },
  shift: { en: "Shift", bn: "শিফট" },
  morning: { en: "Morning", bn: "প্রভাতি" },
  day: { en: "Day", bn: "দিবা" },
  version: { en: "Version", bn: "ভার্সন" },
  banglaMedium: { en: "Bangla Medium", bn: "বাংলা মাধ্যম" },
  englishMedium: { en: "English Version", bn: "ইংরেজি ভার্সন" },
  academicYear: { en: "Academic Year", bn: "শিক্ষাবর্ষ" },
  subject: { en: "Subject", bn: "বিষয়" },
  subjects: { en: "Subjects", bn: "বিষয়সমূহ" },
  group: { en: "Academic Group", bn: "বিভাগ" },
  science: { en: "Science", bn: "বিজ্ঞান" },
  humanities: { en: "Humanities", bn: "মানবিক" },
  businessStudies: { en: "Business Studies", bn: "ব্যবসায় শিক্ষা" },

  // Attendance Terms
  present: { en: "Present", bn: "উপস্থিত" },
  absent: { en: "Absent", bn: "অনুপস্থিত" },
  late: { en: "Late", bn: "বিলম্ব" },
  excused: { en: "Leave / Excused", bn: "ছুটি" },
  attendanceRate: { en: "Attendance Rate", bn: "উপস্থিতির হার" },
  markAttendance: { en: "Mark Attendance", bn: "হাজিরা দিন" },
  rollCall: { en: "Daily Roll Call", bn: "দৈনিক হাজিরা" },
  allPresent: { en: "All Present", bn: "সবাই উপস্থিত" },
  allAbsent: { en: "All Absent", bn: "সবাই অনুপস্থিত" },

  // Exams & Grading (Bangladesh GPA 5.0)
  examination: { en: "Examination", bn: "পরীক্ষা" },
  examTerm: { en: "Exam Term", bn: "পরীক্ষার টার্ম" },
  grade: { en: "Grade", bn: "গ্রেড" },
  gradePoint: { en: "GPA", bn: "জিপিএ" },
  marks: { en: "Marks", bn: "নম্বর" },
  totalMarks: { en: "Total Marks", bn: "মোট নম্বর" },
  obtainedMarks: { en: "Obtained Marks", bn: "প্রাপ্ত নম্বর" },
  cqMarks: { en: "CQ (Creative)", bn: "সৃজনশীল (CQ)" },
  mcqMarks: { en: "MCQ", bn: "এমসিকিউ (MCQ)" },
  practicalMarks: { en: "Practical", bn: "ব্যবহারিক" },
  tabulationSheet: { en: "Tabulation Sheet", bn: "টেবুলেশন শিট" },
  reportCard: { en: "Report Card / Marksheet", bn: "নম্বরপত্র / রিপোর্ট কার্ড" },
  passed: { en: "Passed", bn: "উত্তীর্ণ" },
  failed: { en: "Failed", bn: "অনুত্তীর্ণ" },
  meritPosition: { en: "Merit Position", bn: "মেধাক্রম" },

  // Finance & Payments
  finance: { en: "Finance", bn: "আর্থিক হিসাব" },
  invoice: { en: "Invoice", bn: "ইনভয়েস" },
  invoices: { en: "Invoices", bn: "রসিদ ও বিল" },
  paid: { en: "Paid", bn: "পরিশোধিত" },
  unpaid: { en: "Unpaid", bn: "অপরিশোধিত" },
  partial: { en: "Partial", bn: "আংশিক পরিশোধিত" },
  due: { en: "Due Amount", bn: "বকেয়া" },
  totalAmount: { en: "Total Amount", bn: "মোট পরিমাণ" },
  totalBilled: { en: "Total Billed", bn: "মোট ধার্যকৃত" },
  totalCollected: { en: "Total Collected", bn: "মোট আদায়কৃত" },
  balanceDue: { en: "Balance Due", bn: "অবশিষ্ট বকেয়া" },
  makePayment: { en: "Record Payment", bn: "পেমেন্ট গ্রহণ" },
  paymentMethod: { en: "Payment Method", bn: "পেমেন্ট মাধ্যম" },
  cash: { en: "Cash", bn: "নগদ" },
  bkash: { en: "bKash", bn: "বিকাশ" },
  nagad: { en: "Nagad", bn: "নগদ (Nagad)" },
  moneyReceipt: { en: "Money Receipt", bn: "টাকা জমার রসিদ" },

  // Dashboard Cards & Headers
  welcomeBack: { en: "Welcome back", bn: "স্বাগতম" },
  activeStudents: { en: "Active Students", bn: "সক্রিয় শিক্ষার্থী" },
  activeTeachers: { en: "Teachers & Staff", bn: "শিক্ষক ও কর্মকর্তা" },
  attendanceToday: { en: "Attendance Today", bn: "আজকের উপস্থিতি" },
  feesCollected: { en: "Fees Collected", bn: "আদায়কৃত ফি" },
  financialOverview: { en: "Financial & Billing Overview", bn: "আর্থিক ও ফি আদায় সারসংক্ষেপ" },
  recentNotices: { en: "Notice Bulletin", bn: "জরুরি নোটিশ বোর্ড" },
  quickActions: { en: "Quick Actions", bn: "দ্রুত সেবা" },
  enrolledAcross: { en: "Enrolled across Class 1-10", bn: "১ম থেকে ১০ম শ্রেণিতে ভর্তি" },
  facultyMembers: { en: "Active faculty members", bn: "কর্মরত শিক্ষক ও কর্মী" },
  role: { en: "Role", bn: "পদবি" },

  // Roles Display
  superAdmin: { en: "Super Admin", bn: "সুপার এডমিন" },
  schoolAdmin: { en: "School Admin (Headmaster)", bn: "প্রধান শিক্ষক / অধ্যক্ষ" },
  teacher: { en: "Teacher", bn: "শিক্ষক" },
  student: { en: "Student", bn: "শিক্ষার্থী" },
  parent: { en: "Parent / Guardian", bn: "অভিভাবক" },
  accountant: { en: "Accountant", bn: "হিসাবরক্ষক" },
  librarian: { en: "Librarian", bn: "গ্রন্থাগারিক" },
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("edumanage_lang") as Language;
      if (saved === "en" || saved === "bn") {
        setLanguageState(saved);
      }
    } catch {
      // Ignore if localStorage unavailable
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("edumanage_lang", lang);
    } catch {
      // Ignore error
    }
  };

  const toggleLanguage = () => {
    const nextLang = language === "en" ? "bn" : "en";
    setLanguage(nextLang);
  };

  const t = (key: string, fallback?: string): string => {
    if (translations[key]) {
      return translations[key][language] || fallback || key;
    }
    // Also match direct lowercase or camelCase
    const lower = key.toLowerCase();
    for (const [k, v] of Object.entries(translations)) {
      if (k.toLowerCase() === lower || v.en.toLowerCase() === lower) {
        return v[language] || fallback || key;
      }
    }
    return fallback || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useTranslation = () => useContext(I18nContext);
