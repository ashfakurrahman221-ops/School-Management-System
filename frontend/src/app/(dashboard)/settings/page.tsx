"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import { School } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, Building2, KeyRound, Globe, Moon, CheckCircle2, AlertCircle } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { language, setLanguage } = useTranslation();
  const [school, setSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [passwordSuccess, setPasswordSuccess] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Password Change state
  const [passData, setPassData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  useEffect(() => {
    const fetchSchool = async () => {
      try {
        const res = await api.get("/schools/");
        const list = res.data.results || res.data;
        if (list.length > 0) setSchool(list[0]);
      } catch (err) {
        console.error("Failed to load school details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchool();
  }, []);

  const handleUpdateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!school) return;
    try {
      await api.patch(`/schools/${school.id}/`, school);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to update school info", err);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (passData.new_password !== passData.confirm_password) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      await api.post("/auth/change-password/", passData);
      setPasswordSuccess(true);
      setPassData({ old_password: "", new_password: "", confirm_password: "" });
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err: any) {
      setPasswordError(err.response?.data?.old_password?.[0] || "Failed to update password.");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-emerald-600" /> Institution Profile & Settings
        </h1>
        <p className="text-xs text-slate-500">
          Manage Ministry of Education EIIN, school branding, security credentials, and preferences
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>School institution profile updated successfully!</span>
        </div>
      )}

      {/* School Information Form */}
      {school && (
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" /> Institutional Identity
            </CardTitle>
            <CardDescription>Official government credentials and contact points</CardDescription>
          </CardHeader>

          <form onSubmit={handleUpdateSchool} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Institution Name (English)"
                value={school.name_en}
                onChange={(e) => setSchool({ ...school, name_en: e.target.value })}
                required
              />
              <Input
                label="বিদ্যালয়ের নাম (বাংলায়)"
                value={school.name_bn}
                onChange={(e) => setSchool({ ...school, name_bn: e.target.value })}
              />
              <Input
                label="Official EIIN Number"
                value={school.eiin_number}
                onChange={(e) => setSchool({ ...school, eiin_number: e.target.value })}
                required
              />
              <div>
                <label className="block text-xs font-semibold mb-1">Education Board</label>
                <select
                  value={school.board}
                  onChange={(e) => setSchool({ ...school, board: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900 font-bold"
                >
                  <option value="DHAKA">Dhaka Education Board</option>
                  <option value="CHITTAGONG">Chittagong Education Board</option>
                  <option value="RAJSHAHI">Rajshahi Education Board</option>
                  <option value="COMILLA">Comilla Education Board</option>
                  <option value="JESSORE">Jessore Education Board</option>
                  <option value="BARISAL">Barisal Education Board</option>
                  <option value="SYLHET">Sylhet Education Board</option>
                  <option value="DINAJPUR">Dinajpur Education Board</option>
                  <option value="MYMENSINGH">Mymensingh Education Board</option>
                  <option value="MADRASAH">Bangladesh Madrasah Education Board</option>
                  <option value="TECHNICAL">Bangladesh Technical Education Board</option>
                </select>
              </div>
              <Input
                label="Official Contact Phone"
                value={school.phone}
                onChange={(e) => setSchool({ ...school, phone: e.target.value })}
              />
              <Input
                label="Official Email"
                value={school.email}
                onChange={(e) => setSchool({ ...school, email: e.target.value })}
              />
            </div>

            <Input
              label="Physical Campus Address"
              value={school.address}
              onChange={(e) => setSchool({ ...school, address: e.target.value })}
            />

            <Button type="submit" className="font-bold">
              Save Institutional Profile
            </Button>
          </form>
        </Card>
      )}

      {/* Change Password Card */}
      <Card className="p-6">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-emerald-600" /> Security & Password
          </CardTitle>
          <CardDescription>Update your personal account authentication credentials</CardDescription>
        </CardHeader>

        {passwordSuccess && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Password updated successfully!</span>
          </div>
        )}

        {passwordError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-3 max-w-md pt-2">
          <Input
            label="Current Password"
            type="password"
            value={passData.old_password}
            onChange={(e) => setPassData({ ...passData, old_password: e.target.value })}
            required
          />
          <Input
            label="New Password"
            type="password"
            value={passData.new_password}
            onChange={(e) => setPassData({ ...passData, new_password: e.target.value })}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={passData.confirm_password}
            onChange={(e) => setPassData({ ...passData, confirm_password: e.target.value })}
            required
          />
          <Button type="submit" variant="outline" className="font-bold">
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
}
