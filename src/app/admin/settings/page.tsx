"use client";

import { useState, useEffect, useCallback } from "react";
import { Building, Percent, Clock, CheckCircle2, AlertCircle, CalendarDays, Plus, Trash2 } from "lucide-react";

interface Holiday {
  date: string;
  name: string;
}

export default function AdminSettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Structural State matching the Mongoose Company Schema
  const [form, setForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    address: "",
    overtimeMultiplier: 1.5,
    pfPercentage: 12.0,
    taxPercentage: 10.0,
    maxLeavesPerMonth: 2,
    workingHoursPolicy: {
      name: "Standard",
      officeStartTime: "09:00",
      officeEndTime: "18:00",
      totalDailyHours: 9,
    },
  });

  // Holiday management state
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidayForm, setHolidayForm] = useState({ date: "", name: "" });
  const [holidayFeedback, setHolidayFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isAddingHoliday, setIsAddingHoliday] = useState(false);
  const [deletingHoliday, setDeletingHoliday] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/settings");
      const payload = await res.json();
      if (res.ok && payload.data) {
        setForm({
          name: payload.data.name || "",
          email: payload.data.email || "",
          contactNumber: payload.data.contactNumber || "",
          address: payload.data.address || "",
          overtimeMultiplier: payload.data.overtimeMultiplier || 1.5,
          pfPercentage: payload.data.pfPercentage || 12.0,
          taxPercentage: payload.data.taxPercentage || 10.0,
          maxLeavesPerMonth: payload.data.maxLeavesPerMonth ?? 2,
          workingHoursPolicy: {
            name: payload.data.workingHoursPolicy?.name || "Standard",
            officeStartTime: payload.data.workingHoursPolicy?.officeStartTime || "09:00",
            officeEndTime: payload.data.workingHoursPolicy?.officeEndTime || "18:00",
            totalDailyHours: payload.data.workingHoursPolicy?.totalDailyHours || 9,
          },
        });
      }
    } catch (err) {
      console.error("Failed loading corporate parameters file:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchHolidays = useCallback(async () => {
    try {
      const res = await fetch("/api/holidays");
      const payload = await res.json();
      if (res.ok) setHolidays(payload.data || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    fetchHolidays();
  }, [fetchSettings, fetchHolidays]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || "Failed compiling settings mutation.");

      setFeedback({ type: "success", text: "Master organization governance structures saved successfully." });
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "An exception error occurred." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddHoliday = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!holidayForm.date || !holidayForm.name.trim()) return;
    setIsAddingHoliday(true);
    setHolidayFeedback(null);
    try {
      const res = await fetch("/api/holidays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: holidayForm.date, name: holidayForm.name.trim() }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || "Failed to add holiday.");
      setHolidayFeedback({ type: "success", text: `Holiday "${payload.name}" declared. ${payload.markedEmployees} employee(s) marked.` });
      setHolidayForm({ date: "", name: "" });
      fetchHolidays();
    } catch (err: any) {
      setHolidayFeedback({ type: "error", text: err.message });
    } finally {
      setIsAddingHoliday(false);
    }
  };

  const handleDeleteHoliday = async (dateStr: string) => {
    setDeletingHoliday(dateStr);
    try {
      await fetch("/api/holidays", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateStr }),
      });
      fetchHolidays();
    } finally {
      setDeletingHoliday(null);
    }
  };

  const formatHolidayDate = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  if (isLoading) {
    return (
      <div className="text-center py-24 text-xs font-normal text-gray-400">
        Loading centralized configuration parameters map files...
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-4xl mx-auto text-[#1D1B20]">
      
      {/* ================= STRUCTURAL MODULE HEADER ================= */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]">Governance Settings</h1>
        <p className="text-xs sm:text-sm text-gray-500 font-normal">Configure global company profile matrices, legal withholdings percentages, and compliance rules.</p>
      </div>

      {/* ================= DYNAMIC ACTION FEEDBACK NOTIFICATIONS ================= */}
      {feedback && (
        <div className={`rounded-xl p-4 text-xs font-medium flex items-center gap-2.5 border backdrop-blur-sm animate-in fade-in duration-200 ${
          feedback.type === "success" 
            ? "bg-emerald-50 text-emerald-800 border-emerald-200/60" 
            : "bg-red-50 text-red-800 border-red-200/60"
        }`}>
          {feedback.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* ================= SECTION 1: IDENTITY PROFILE ================= */}
        <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] space-y-5">
          <div className="flex items-center gap-2 font-semibold text-[#111111] text-base border-b border-gray-100 pb-3">
            <Building className="h-4 w-4 text-gray-900 stroke-[2]" />
            <h3 className="tracking-tight">Institutional Identity</h3>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Company Entity Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                placeholder="Google India Pvt Ltd"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Corporate Helpline Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                placeholder="ops@company.in"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Contact Phone String</label>
              <input
                type="text"
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">HQ Registered Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                placeholder="DLF CyberHub, Phase 3, Gurugram, Haryana"
              />
            </div>
          </div>
        </div>

        {/* ================= SECTION 2: FISCAL WITHHOLDINGS CONFIGS ================= */}
        <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] space-y-5">
          <div className="flex items-center gap-2 font-semibold text-[#111111] text-base border-b border-gray-100 pb-3">
            <Percent className="h-4 w-4 text-gray-900 stroke-[2]" />
            <h3 className="tracking-tight">Payroll & Tax Withholding Configurations</h3>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Overtime Wage Factor</label>
              <input
                type="number"
                step="0.1"
                min="1.0"
                required
                value={form.overtimeMultiplier}
                onChange={(e) => setForm({ ...form, overtimeMultiplier: parseFloat(e.target.value) || 1.5 })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Provident Fund (PF) (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="50"
                required
                value={form.pfPercentage}
                onChange={(e) => setForm({ ...form, pfPercentage: parseFloat(e.target.value) || 0 })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Income Tax Retention (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="50"
                required
                value={form.taxPercentage}
                onChange={(e) => setForm({ ...form, taxPercentage: parseFloat(e.target.value) || 0 })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Free Leaves / Month
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="30"
                required
                value={form.maxLeavesPerMonth}
                onChange={(e) => setForm({ ...form, maxLeavesPerMonth: parseInt(e.target.value, 10) || 0 })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
              <p className="mt-1.5 text-[10px] text-gray-400">Leaves within this limit have no salary deduction</p>
            </div>
          </div>
        </div>

        {/* ================= SECTION 3: SHIFT POLICIES ================= */}
        <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] space-y-5">
          <div className="flex items-center gap-2 font-semibold text-[#111111] text-base border-b border-gray-100 pb-3">
            <Clock className="h-4 w-4 text-gray-900 stroke-[2]" />
            <h3 className="tracking-tight">Tracking Shift Policies</h3>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">Shift Expected Check-In</label>
              <input
                type="time"
                required
                value={form.workingHoursPolicy.officeStartTime}
                onChange={(e) => setForm({
                  ...form,
                  workingHoursPolicy: { ...form.workingHoursPolicy, officeStartTime: e.target.value }
                })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">Shift Expected Check-Out</label>
              <input
                type="time"
                required
                value={form.workingHoursPolicy.officeEndTime}
                onChange={(e) => setForm({
                  ...form,
                  workingHoursPolicy: { ...form.workingHoursPolicy, officeEndTime: e.target.value }
                })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">Daily Benchmarked Hours</label>
              <input
                type="number"
                min="1"
                max="24"
                required
                value={form.workingHoursPolicy.totalDailyHours}
                onChange={(e) => setForm({
                  ...form,
                  workingHoursPolicy: { ...form.workingHoursPolicy, totalDailyHours: parseInt(e.target.value, 10) || 9 }
                })}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
              />
            </div>
          </div>
        </div>

        {/* ================= SUBMIT ACTION BUTTON ================= */}
        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#111111] hover:bg-black text-white text-sm font-semibold px-6 py-3 rounded-full shadow-sm transition-all duration-200 ease-out cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          >
            {isSubmitting ? "Committing Configuration Changes..." : "Save Governance Profile"}
          </button>
        </div>
      </form>

      {/* ================= SECTION 4: COMPANY HOLIDAYS ================= */}
      <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] space-y-5">
        <div className="flex items-center gap-2 font-semibold text-[#111111] text-base border-b border-gray-100 pb-3">
          <CalendarDays className="h-4 w-4 text-gray-900 stroke-[2]" />
          <h3 className="tracking-tight">Company Holidays</h3>
        </div>

        <p className="text-xs text-gray-400 leading-relaxed">
          Declaring a holiday marks all active employees as <span className="font-semibold text-gray-600">HOLIDAY</span> for that date — no salary deduction is applied. The attendance calendar will reflect it.
        </p>

        {holidayFeedback && (
          <div className={`rounded-xl p-3.5 text-xs font-medium flex items-center gap-2.5 border animate-in fade-in duration-200 ${
            holidayFeedback.type === "success" ? "bg-emerald-50 text-emerald-800 border-emerald-200/60" : "bg-red-50 text-red-800 border-red-200/60"
          }`}>
            {holidayFeedback.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />}
            <span>{holidayFeedback.text}</span>
          </div>
        )}

        {/* Add holiday form */}
        <form onSubmit={handleAddHoliday} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Holiday Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Diwali, Republic Day"
              value={holidayForm.name}
              onChange={e => setHolidayForm(f => ({ ...f, name: e.target.value }))}
              className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
            />
          </div>
          <div className="sm:w-44">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Date</label>
            <input
              type="date"
              required
              value={holidayForm.date}
              onChange={e => setHolidayForm(f => ({ ...f, date: e.target.value }))}
              className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
            />
          </div>
          <div className="sm:self-end">
            <button
              type="submit"
              disabled={isAddingHoliday}
              className="inline-flex items-center gap-2 bg-[#111111] hover:bg-black text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-sm transition-all cursor-pointer disabled:opacity-40 disabled:pointer-events-none w-full sm:w-auto justify-center"
            >
              <Plus className="h-3.5 w-3.5" />
              {isAddingHoliday ? "Adding..." : "Declare Holiday"}
            </button>
          </div>
        </form>

        {/* Holiday list */}
        {holidays.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4 border border-dashed border-gray-200 rounded-xl">
            No company holidays declared yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100 border border-gray-200/70 rounded-xl overflow-hidden">
            {holidays
              .slice()
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .map(h => {
                const iso = new Date(h.date).toISOString().split("T")[0];
                return (
                  <div key={iso} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-gray-100 border border-gray-200 p-2 text-gray-500">
                        <CalendarDays className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{h.name}</p>
                        <p className="text-xs text-gray-400">{formatHolidayDate(h.date)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteHoliday(iso)}
                      disabled={deletingHoliday === iso}
                      className="p-2 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer disabled:opacity-40"
                      title="Remove holiday"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}