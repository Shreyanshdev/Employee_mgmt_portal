"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Users, UserPlus, Check, X, Search, Briefcase, DollarSign, Calendar, ChevronDown } from "lucide-react";

interface EmployeeRecord {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  employmentStatus?: string;
  desiredDepartment?: string;
  desiredDesignation?: string;
  hraEnabled?: boolean;
  hraAmount?: number;
}

export default function WorkforceManagementPage() {
  const [activeTab, setActiveTab] = useState<"active" | "pending">("active");
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [pendingList, setPendingList] = useState<EmployeeRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Custom Dropdown UI State parameters
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // HRA inline editing state: { [employeeId]: { hraEnabled, hraAmount, saving } }
  const [hraState, setHraState] = useState<Record<string, { hraEnabled: boolean; hraAmount: number; saving: boolean }>>({});

  const saveHra = async (empId: string) => {
    const s = hraState[empId];
    if (!s) return;
    setHraState((prev) => ({ ...prev, [empId]: { ...prev[empId], saving: true } }));
    try {
      await fetch(`/api/employees/${empId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hraEnabled: s.hraEnabled, hraAmount: s.hraAmount }),
      });
    } finally {
      setHraState((prev) => ({ ...prev, [empId]: { ...prev[empId], saving: false } }));
    }
  };

  // Modal Workflow Handling States
  const [selectedProfile, setSelectedProfile] = useState<EmployeeRecord | null>(null);
  const [modalAction, setModalAction] = useState<"APPROVE" | "REJECT" | null>(null);
  const [approvalData, setApprovalData] = useState({ department: "", designation: "", grossSalary: "", joiningDate: "" });
  const [rejectionReason, setRejectionReason] = useState("");

  const departments = [
    { value: "", label: "All Operational Departments" },
    { value: "Engineering", label: "Engineering" },
    { value: "Human Resources", label: "Human Resources" },
    { value: "Finance", label: "Finance" },
    { value: "Marketing", label: "Marketing" }
  ];

  // Close custom floating drop selector if clicked outside component boundaries
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchActiveWorkforce = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (deptFilter) params.append("department", deptFilter);
      
      const res = await fetch(`/api/employees?${params.toString()}`);
      const payload = await res.json();
      if (res.ok) setEmployees(payload.records || []);
    } catch (err) {
      console.error("Failed fetching active directory registry lists:", err);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, deptFilter]);

  const fetchPendingQueue = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/employees/onboarding");
      const payload = await res.json();
      if (res.ok) setPendingList(payload.data || []);
    } catch (err) {
      console.error("Failed fetching onboarding stack pipeline items:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "active") {
      fetchActiveWorkforce();
    } else {
      fetchPendingQueue();
    }
  }, [activeTab, fetchActiveWorkforce, fetchPendingQueue]);

  const handleActionExecution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfile) return;

    try {
      const bodyPayload = {
        action: modalAction,
        employeeProfileId: selectedProfile._id,
        ...(modalAction === "APPROVE" ? {
          ...approvalData,
          grossSalary: parseFloat(approvalData.grossSalary),
        } : { reason: rejectionReason }),
      };

      const res = await fetch("/api/employees/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      if (res.ok) {
        setSelectedProfile(null);
        setModalAction(null);
        setApprovalData({ department: "", designation: "", grossSalary: "", joiningDate: "" });
        setRejectionReason("");
        fetchPendingQueue();
      } else {
        const errPayload = await res.json();
        alert(errPayload.error || "Transaction assignment workflow error failed.");
      }
    } catch (err) {
      console.error("Onboarding response execution tracking pipeline exception error:", err);
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto text-[#1D1B20]">
      
      {/* ================= STRUCTURAL MODULE HEADER ================= */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]">Workforce Hub</h1>
        <p className="text-xs sm:text-sm text-gray-500 font-normal">Govern corporate rosters, manage structures, and review entry configurations.</p>
      </div>

      {/* ================= TAB NAVIGATION PANELS ================= */}
      <div className="flex border-b border-gray-100 gap-8 text-sm font-medium">
        <button
          onClick={() => setActiveTab("active")}
          className={`pb-3.5 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "active" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-400 hover:text-gray-900"
          }`}
        >
          <Users className="h-4 w-4 stroke-[1.75]" /> Active Workforce 
          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full font-normal text-gray-500 ml-1">
            {employees.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("pending")}
          className={`pb-3.5 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "pending" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-400 hover:text-gray-900"
          }`}
        >
          <UserPlus className="h-4 w-4 stroke-[1.75]" /> Onboarding Pipeline
          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full font-normal text-gray-500 ml-1">
            {pendingList.length}
          </span>
        </button>
      </div>

      {/* ================= FILTERING BAR WITH CUSTOM DROPDOWN ================= */}
      {activeTab === "active" && (
        <div className="flex flex-col gap-4 sm:flex-row relative z-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by full legal name, ID index reference, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-full text-sm rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
            />
          </div>

          {/* CUSTOM HIGH-SMOOTHNESS FILTER DROPDOWN COMPONENT */}
          <div className="relative min-w-[240px]" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50/50 text-gray-700 hover:bg-white focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all cursor-pointer"
            >
              <span className="truncate">
                {departments.find((d) => d.value === deptFilter)?.label || "All Operational Departments"}
              </span>
              <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Absolute Popup List Panel */}
            <div 
              className={`absolute right-0 mt-2 w-full rounded-xl border border-gray-200 bg-white/90 backdrop-blur-md shadow-2xl p-1.5 space-y-0.5 transition-all duration-300 origin-top ${
                isDropdownOpen 
                  ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" 
                  : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
              }`}
            >
              {departments.map((dept) => (
                <button
                  key={dept.value}
                  type="button"
                  onClick={() => {
                    setDeptFilter(dept.value);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all cursor-pointer ${
                    deptFilter === dept.value 
                      ? "bg-[#111111] text-white font-medium" 
                      : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                  }`}
                >
                  {dept.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= PRIMARY LEDGER TABLE CONTAINER ================= */}
      <div className="rounded-2xl border border-gray-200/70 bg-white overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.02)] relative z-10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500">
            <thead className="bg-gray-50/80 text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-200/60">
              {activeTab === "active" ? (
                <tr>
                  <th className="px-4 sm:px-6 py-4">Employee Details</th>
                  <th className="px-4 sm:px-6 py-4 hidden md:table-cell">Corporate ID</th>
                  <th className="px-4 sm:px-6 py-4 hidden sm:table-cell">Department</th>
                  <th className="px-4 sm:px-6 py-4 hidden lg:table-cell">Role</th>
                  <th className="px-4 sm:px-6 py-4 text-center hidden sm:table-cell">Status</th>
                  <th className="px-4 sm:px-6 py-4 text-center">HRA</th>
                </tr>
              ) : (
                <tr>
                  <th className="px-4 sm:px-6 py-4">Applicant Profile</th>
                  <th className="px-4 sm:px-6 py-4 hidden sm:table-cell">Contact</th>
                  <th className="px-4 sm:px-6 py-4 hidden sm:table-cell">Desired Placement</th>
                  <th className="px-4 sm:px-6 py-4 text-right">Actions</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-xs text-gray-400 font-normal">
                    Querying records from the core cloud cluster matrix files...
                  </td>
                </tr>
              ) : activeTab === "active" ? (
                employees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-xs text-gray-400 font-normal">No matching active workforce profiles located inside current directory fields.</td>
                  </tr>
                ) : (
                  employees.map((emp) => {
                    const hra = hraState[emp._id] ?? { hraEnabled: emp.hraEnabled ?? false, hraAmount: emp.hraAmount ?? 0, saving: false };
                    return (
                      <tr key={emp._id} className="hover:bg-gray-50/30 transition-colors duration-150">
                        <td className="px-4 sm:px-6 py-4 font-medium text-[#111111]">
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{emp.fullName}</span>
                            <span className="text-xs text-gray-400 font-normal mt-0.5">{emp.email}</span>
                            <span className="text-xs text-gray-500 mt-0.5 sm:hidden">{emp.department || "Unassigned"}</span>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-xs font-mono font-semibold text-gray-900 hidden md:table-cell">{emp.employeeId || "—"}</td>
                        <td className="px-4 sm:px-6 py-4 text-xs text-gray-600 font-medium hidden sm:table-cell">{emp.department || "Unassigned"}</td>
                        <td className="px-4 sm:px-6 py-4 text-xs text-gray-400 font-normal hidden lg:table-cell">{emp.designation || "Unassigned"}</td>
                        <td className="px-4 sm:px-6 py-4 text-center hidden sm:table-cell">
                          <span className="inline-flex items-center rounded-full bg-gray-100 text-gray-800 px-3 py-1 text-xs font-medium border border-gray-200/50">
                            {emp.employmentStatus}
                          </span>
                        </td>
                        {/* HRA inline toggle + amount */}
                        <td className="px-4 sm:px-6 py-4">
                          <div className="flex flex-col items-center gap-2">
                            <button
                              onClick={() => {
                                const next = !hra.hraEnabled;
                                setHraState((prev) => ({ ...prev, [emp._id]: { ...hra, hraEnabled: next } }));
                                fetch(`/api/employees/${emp._id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ hraEnabled: next, hraAmount: hra.hraAmount }),
                                });
                              }}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${hra.hraEnabled ? "bg-emerald-500" : "bg-gray-200"}`}
                              title={hra.hraEnabled ? "Disable HRA" : "Enable HRA"}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${hra.hraEnabled ? "translate-x-4" : "translate-x-0"}`} />
                            </button>
                            {hra.hraEnabled && (
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-400">₹</span>
                                <input
                                  type="number"
                                  min="0"
                                  value={hra.hraAmount}
                                  onChange={(e) =>
                                    setHraState((prev) => ({ ...prev, [emp._id]: { ...hra, hraAmount: parseFloat(e.target.value) || 0 } }))
                                  }
                                  onBlur={() => saveHra(emp._id)}
                                  className="w-16 sm:w-20 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/5"
                                  placeholder="0"
                                />
                                {hra.saving && <span className="text-[10px] text-gray-400">...</span>}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )
              ) : (
                pendingList.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-xs text-gray-400 font-normal">Onboarding resolution pipeline clear. No applications require evaluation.</td>
                  </tr>
                ) : (
                  pendingList.map((app) => (
                    <tr key={app._id} className="hover:bg-gray-50/30 transition-colors duration-150">
                      <td className="px-4 sm:px-6 py-4 font-medium text-[#111111]">
                        <span className="font-medium block text-sm">{app.fullName}</span>
                        <span className="text-xs text-gray-400 font-normal mt-0.5">{app.email}</span>
                        <span className="text-xs text-gray-500 mt-0.5 sm:hidden">{app.desiredDepartment}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-xs text-gray-500 font-medium hidden sm:table-cell">{app.mobile}</td>
                      <td className="px-4 sm:px-6 py-4 text-xs text-gray-600 hidden sm:table-cell">
                        <span className="block font-medium text-gray-800">Dept: {app.desiredDepartment}</span>
                        <span className="block text-gray-400 mt-0.5">Role: {app.desiredDesignation}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => { setSelectedProfile(app); setModalAction("APPROVE"); }}
                            className="inline-flex items-center justify-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 px-3 sm:px-4 py-1.5 hover:bg-emerald-100 shadow-xs transition-all cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Authorize</span>
                          </button>
                          <button
                            onClick={() => { setSelectedProfile(app); setModalAction("REJECT"); }}
                            className="inline-flex items-center justify-center gap-1 rounded-full bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 px-3 sm:px-4 py-1.5 hover:bg-rose-100 shadow-xs transition-all cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Decline</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= ONBOARDING CLEARANCE OVERLAY DIALOG ================= */}
      {selectedProfile && modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-[#111111]">
                {modalAction === "APPROVE" ? "Authorize Professional Profile Activation" : "Decline Onboarding Request"}
              </h3>
              <p className="text-xs text-gray-400 mt-1">Review processing pipeline entry file for: <span className="text-gray-700 font-medium">{selectedProfile.fullName}</span></p>
            </div>

            <form onSubmit={handleActionExecution} className="space-y-4">
              {modalAction === "APPROVE" ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-gray-400" /> Official Department Assigned
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Engineering"
                      value={approvalData.department}
                      onChange={(e) => setApprovalData({ ...approvalData, department: e.target.value })}
                      className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-gray-400" /> Official Designation Assignment
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Core Infra Engineer"
                      value={approvalData.designation}
                      onChange={(e) => setApprovalData({ ...approvalData, designation: e.target.value })}
                      className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <DollarSign className="h-3.5 w-3.5 text-gray-400" /> Gross Salary Base (₹)
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="e.g. 75000"
                        value={approvalData.grossSalary}
                        onChange={(e) => setApprovalData({ ...approvalData, grossSalary: e.target.value })}
                        className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" /> Access Effective Date
                      </label>
                      <input
                        type="date"
                        required
                        value={approvalData.joiningDate}
                        onChange={(e) => setApprovalData({ ...approvalData, joiningDate: e.target.value })}
                        className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">State Reason for Profile Rejection</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide clear administrative rationale notes to dispatch to applicant..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 transition-all resize-none"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => { setSelectedProfile(null); setModalAction(null); }}
                  className="rounded-full border border-gray-200 bg-white px-5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-all cursor-pointer shadow-xs"
                >
                  Dismiss Form
                </button>
                <button
                  type="submit"
                  className={`rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm transition-all cursor-pointer ${
                    modalAction === "APPROVE" 
                      ? "bg-[#111111] hover:bg-black" 
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {modalAction === "APPROVE" ? "Confirm Contract Activation" : "Deny Registry Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}