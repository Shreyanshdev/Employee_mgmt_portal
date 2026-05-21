import Link from "next/link";
import {
  Users,
  Clock,
  CreditCard,
  UserPlus,
  ArrowUpRight,
  AlertCircle
} from "lucide-react";
import { dashboardService } from "@/modules/dashboard/service";
import { DashboardCharts } from "@/components/shared/dashboard-charts";

export const revalidate = 0; // Maintain absolute dynamic computation parameters

export default async function AdminDashboardPage() {
  const metrics = await dashboardService.getAdminDashboardMetrics();

  const kpiCards = [
    {
      title: "Active Workforce",
      value: metrics.kpis.totalWorkforce,
      description: "Total onboarded active employees",
      icon: Users,
      color: "text-gray-900 bg-gray-50 border-gray-200/60",
    },
    {
      title: "Pending Onboarding",
      value: metrics.kpis.pendingApprovals,
      description: "Applications awaiting evaluation",
      icon: UserPlus,
      color: "text-gray-900 bg-gray-50 border-gray-200/60",
    },
    {
      title: "Attendance Rate Today",
      value: `${metrics.kpis.attendanceRateToday}%`,
      description: "Proportion of active staff checked in",
      icon: Clock,
      color: "text-gray-900 bg-gray-50 border-gray-200/60",
    },
    {
      title: "Monthly Payroll Committed",
      value: new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }).format(metrics.kpis.monthlyPayrollOutlayNet),
      description: "Net settlement aggregate outlay",
      icon: CreditCard,
      color: "text-gray-900 bg-gray-50 border-gray-200/60",
    },
  ];

  return (
    /* The layout uses global transition variables (`duration-300 ease-[cubic-bezier(...)]`)
      to move exactly in sync with the collapsing sidebar layout changes.
    */
    <div className="space-y-8 sm:space-y-10 max-w-7xl mx-auto text-[#1D1B20] transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]">

      {/* ================= HEADER PANEL ================= */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]">
          System Analytics Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 font-normal">
          Real-time governance oversight and payroll telemetry operations console.
        </p>
      </div>

      {/* ================= KPI CARD PANEL ================= */}
      {/* Grid adjusts configuration fluidly based on the responsive container query tree.
        When sidebar collapses (`has-[:aside.w-20]`), the layout opens up extra subpixel width values.
      */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 transition-all duration-300">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-gray-200/70 bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] flex items-center justify-between transition-all duration-200 hover:border-gray-300"
            >
              <div className="space-y-1 sm:space-y-1.5 min-w-0 pr-2">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400 truncate">
                  {kpi.title}
                </p>
                <p className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111]">
                  {kpi.value}
                </p>
                <p className="text-[10px] sm:text-xs text-gray-400 font-normal hidden sm:block">
                  {kpi.description}
                </p>
              </div>
              <div className={`rounded-xl border p-2 sm:p-3 flex items-center justify-center shrink-0 ${kpi.color}`}>
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 stroke-[1.75]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= CHARTS WRAPPER ================= */}
      <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] transition-all duration-300">
        <DashboardCharts
          attendanceData={metrics.attendanceTodayBreakdown}
          monthlyNetOutlay={metrics.kpis.monthlyPayrollOutlayNet}
        />
      </div>

      {/* ================= DATA FEEDS & COMPLIANCE SPLIT ================= */}
      {/* Dynamically reacts to parent sidebar alterations.
        Changes structural split behaviors smoothly on wide displays based on layout limits.
      */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 transition-all duration-300">

        {/* Compliance Status Block */}
        <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] flex flex-col justify-between transition-all duration-300">
          <div>
            <h3 className="font-semibold text-[#111111] text-base tracking-tight mb-1">
              Compliance Status
            </h3>
            <p className="text-xs text-gray-400 mb-5">Operations monitoring items.</p>
            <p className="text-sm text-gray-500 font-normal leading-relaxed">
              Daily clock transactions are benchmarked against the standard system configuration profile rules. Missed check-points require administrative overrides.
            </p>
          </div>

          <div className="mt-6 rounded-xl bg-gray-50/50 border border-gray-200/60 p-4 flex items-start gap-3 text-xs text-gray-600 leading-normal">
            <AlertCircle className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
            <span>
              Currently <strong>{metrics.attendanceTodayBreakdown.unmarked}</strong> active employees have not posted a checkpoint today.
            </span>
          </div>
        </div>

        {/* Pending Registration Requests Grid Feed */}
        <div className="xl:col-span-2 rounded-2xl border border-gray-200/70 bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.02)] transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-[#111111] text-base tracking-tight mb-1">
                Recent Registry Submissions
              </h3>
              <p className="text-xs text-gray-400">Latest workforce profiles awaiting system approval entries.</p>
            </div>

            <Link
              href="/admin/employees"
              className="inline-flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-semibold px-4 py-2 rounded-full text-gray-700 transition-all cursor-pointer shadow-xs"
            >
              Manage Queue <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto transition-all duration-300">
            <table className="w-full text-left text-sm text-gray-500">
              <thead className="bg-gray-50/80 text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-200/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Employee Candidate</th>
                  <th className="px-4 py-3 font-semibold hidden sm:table-cell">Department</th>
                  <th className="px-4 py-3 font-semibold hidden md:table-cell">Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {metrics.recentRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-xs text-gray-400 font-normal">
                      The application queue is completely clear. No registrations are pending review.
                    </td>
                  </tr>
                ) : (
                  metrics.recentRegistrations.map((request) => (
                    <tr key={request.id.toString()} className="hover:bg-gray-50/30 transition-colors duration-150">
                      <td className="px-4 py-4 font-medium text-[#111111]">
                        <div className="flex flex-col">
                          <span className="font-medium">{request.name}</span>
                          <span className="text-xs text-gray-400 font-normal mt-0.5">{request.email}</span>
                          <span className="text-xs text-gray-500 mt-0.5 sm:hidden">{request.dept}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-normal text-gray-600 hidden sm:table-cell">
                        {request.dept}
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-400 font-normal hidden md:table-cell">
                        {new Date(request.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          href="/admin/employees"
                          className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-3 sm:px-4 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-all cursor-pointer shadow-xs"
                        >
                          Evaluate
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}