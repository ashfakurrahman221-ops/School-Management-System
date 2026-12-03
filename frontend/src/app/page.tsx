"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }

    // Safety fallback: if auth check takes longer than 1.2s, force redirect to login
    const fallbackTimer = setTimeout(() => {
      router.replace("/login");
    }, 1200);

    return () => clearTimeout(fallbackTimer);
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="flex flex-col items-center gap-3 text-center p-6">
        <div className="w-9 h-9 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-400">Loading EduManage BD ERP...</p>
        <Link
          href="/login"
          className="mt-3 inline-block px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-sm"
        >
          Go to Login / লগইন পেইজে যান &rarr;
        </Link>
      </div>
    </div>
  );
}
