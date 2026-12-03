"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCheck,
  UserPlus,
  BookOpen,
  CalendarCheck,
  Award,
  CreditCard,
  Clock,
  BookMarked,
  Bus,
  BellRing,
  BarChart3,
  Settings,
  ChevronRight,
  ShieldCheck,
  X,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t, language } = useTranslation();

  const role = user?.role || "STUDENT";

  const getNavItems = () => {
    // Navigation filtered by role
    const items = [
      {
        title: t("dashboard"),
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT", "PARENT", "ACCOUNTANT", "LIBRARIAN"],
      },
      {
        title: t("students"),
        href: "/students",
        icon: Users,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "ACCOUNTANT"],
      },
      {
        title: t("teachers"),
        href: "/teachers",
        icon: UserCheck,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"],
      },
      {
        title: t("admissions"),
        href: "/admissions",
        icon: UserPlus,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"],
      },
      {
        title: t("academics"),
        href: "/academics",
        icon: BookOpen,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"],
      },
      {
        title: t("attendance"),
        href: "/attendance/daily",
        icon: CalendarCheck,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT", "PARENT"],
      },
      {
        title: t("examinations"),
        href: "/exams",
        icon: Award,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT", "PARENT"],
      },
      {
        title: t("feesAccounting"),
        href: "/finance",
        icon: CreditCard,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "ACCOUNTANT", "STUDENT", "PARENT"],
      },
      {
        title: t("timetable"),
        href: "/timetable",
        icon: Clock,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT"],
      },
      {
        title: t("library"),
        href: "/library",
        icon: BookMarked,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "LIBRARIAN", "STUDENT", "TEACHER"],
      },
      {
        title: t("transport"),
        href: "/transport",
        icon: Bus,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"],
      },
      {
        title: t("notifications"),
        href: "/notifications",
        icon: BellRing,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT", "PARENT", "ACCOUNTANT", "LIBRARIAN"],
      },
      {
        title: t("reports"),
        href: "/reports",
        icon: BarChart3,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "ACCOUNTANT"],
      },
      {
        title: t("settings"),
        href: "/settings",
        icon: Settings,
        roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"],
      },
    ];

    return items.filter((item) => item.roles.includes(role));
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950 transition-transform duration-300 ease-in-out md:translate-x-0 flex flex-col justify-between sidebar-container",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div>
          {/* Logo & Brand Header */}
          <div className="flex items-center justify-between h-16 px-5 border-b border-slate-200/80 dark:border-slate-800">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/30">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  EduManage <span className="text-xs px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">BD</span>
                </h1>
                <p className="text-[10px] text-slate-500 font-medium">NCTB Class 1-10 ERP</p>
              </div>
            </Link>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Role Badge */}
          <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-900/60 bg-slate-50/60 dark:bg-slate-900/30">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {user?.role_display || role}
              </span>
            </div>
            {user?.school_name && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {user.school_name}
              </p>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-170px)]">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (window.innerWidth < 768) onClose();
                  }}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group",
                    isActive
                      ? "bg-emerald-600 text-white font-semibold shadow-sm shadow-emerald-700/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-900"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-500 dark:text-slate-400")} />
                    <span>{item.title}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 text-center">
          <p className="text-[10px] text-slate-400">EduManage BD v1.0 • Bangladesh Standard</p>
        </div>
      </aside>
    </>
  );
}
