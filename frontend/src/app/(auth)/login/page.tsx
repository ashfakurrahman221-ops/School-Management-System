"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GraduationCap, Shield, Lock, User, AlertCircle, Globe } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(1, "Username or Email is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { language, setLanguage, t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "headmaster",
      password: "Headmaster@123",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await login(data);
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.detail ||
        err.response?.data?.errors?.detail ||
        (language === "bn"
          ? "ইউজারনেম অথবা পাসওয়ার্ড সঠিক নয়। পুনরায় চেষ্টা করুন।"
          : "Invalid username or password. Please check your credentials.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoRole = (u: string, p: string) => {
    setValue("username", u);
    setValue("password", p);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 p-8">
        {/* Language Switcher in Login Header */}
        <div className="flex justify-end mb-3">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-100 dark:bg-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setLanguage("bn")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-bold transition-all text-xs",
                language === "bn"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-bold transition-all text-xs",
                language === "en"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              English
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            EduManage <span className="text-emerald-600">BD</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("loginSubtitle")}
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t("usernameLabel")}
            placeholder={t("usernamePlaceholder")}
            error={errors.username?.message}
            {...register("username")}
          />

          <Input
            label={t("passwordLabel")}
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
              <input type="checkbox" className="rounded text-emerald-600 focus:ring-emerald-500" defaultChecked />
              <span>{language === "bn" ? "মনে রাখুন" : "Remember me"}</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              {t("forgotPassword")}
            </Link>
          </div>

          <Button type="submit" isLoading={isLoading} className="w-full h-11 text-sm font-bold mt-2">
            {t("signInButton")}
          </Button>
        </form>

        {/* 1-Click Role Switcher Demo Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 text-center">
            {t("demoRoleTitle")}
          </p>
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setDemoRole("headmaster", "Headmaster@123")}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              {language === "bn" ? "প্রধান শিক্ষক" : "School Admin"}
            </button>
            <button
              type="button"
              onClick={() => setDemoRole("teacher_rahim", "Teacher@123")}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              {language === "bn" ? "শিক্ষক" : "Teacher"}
            </button>
            <button
              type="button"
              onClick={() => setDemoRole("student_tanvir", "Student@123")}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              {language === "bn" ? "শিক্ষার্থী" : "Student"}
            </button>
            <button
              type="button"
              onClick={() => setDemoRole("parent_kamal", "Parent@123")}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              {language === "bn" ? "অভিভাবক" : "Parent"}
            </button>
            <button
              type="button"
              onClick={() => setDemoRole("accountant_kabir", "Accountant@123")}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              {language === "bn" ? "হিসাবরক্ষক" : "Accountant"}
            </button>
            <button
              type="button"
              onClick={() => setDemoRole("librarian_nasima", "Librarian@123")}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              {language === "bn" ? "গ্রন্থাগারিক" : "Librarian"}
            </button>
          </div>
        </div>

        {/* Public Admissions Link */}
        <div className="mt-5 text-center text-xs text-slate-500">
          {t("wantToApply")}{" "}
          <Link href="/admissions/apply" className="text-emerald-600 font-bold hover:underline">
            {t("applyAdmission")}
          </Link>
        </div>
      </div>
    </div>
  );
}
