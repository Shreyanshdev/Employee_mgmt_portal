import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { payrollService } from "@/modules/payroll/service";
import { CreditCard, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";

export const revalidate = 0;

export default async function EmployeePayrollPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("hrflow_access")?.value;
  const session = token ? verifyAccessToken(token) : null;

  if (!session) redirect("/login");

  const releasedSlips = await payrollService.getEmployeePayslipArchive(session.userId);

  const formatIndianCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  const getMonthName = (monthNum: number) =>
    new Date(2026, monthNum - 1, 1).toLocaleString("en-US", { month: "long" });

  return (
    <div className="space-y-10 max-w-7xl mx-auto text-[#1D1B20]">
      
      {/* Header Profile Info */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]">My Compensation Archive</h1>
        <p className="text-xs sm:text-sm text-gray-500 font-normal">View secure corporate salary disclosures, historical slips, and download printable records.</p>
      </div>

      {releasedSlips.length === 0 ? (
        <div className="rounded-2xl border border-gray-200/70 bg-white p-12 text-center shadow-[0_12px_30px_rgba(0,0,0,0.02)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400 mb-4 border border-gray-200/60">
            <CreditCard className="h-5 w-5 stroke-[1.75]" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900 tracking-tight">No Released Payslips Located</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto leading-relaxed font-normal">
            Your historical records ledger is currently empty. Slips become accessible here as soon as management finalizes the cycle.
          </p>
        </div>
      ) : (
        /* Premium Minimalist History Ledger Table Matrix */
        <div className="rounded-2xl border border-gray-200/70 bg-white overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.02)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-500">
              <thead className="bg-gray-50/80 text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-200/60">
                <tr>
                  <th className="px-4 sm:px-6 py-4">Statement Period</th>
                  <th className="px-4 sm:px-6 py-4 hidden sm:table-cell">Gross Earnings</th>
                  <th className="px-4 sm:px-6 py-4 hidden md:table-cell">Total Retentions</th>
                  <th className="px-4 sm:px-6 py-4">Net Take-Home</th>
                  <th className="px-4 sm:px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {releasedSlips.map((slip: any) => (
                  <tr key={slip._id.toString()} className="hover:bg-gray-50/30 transition-colors duration-150">
                    <td className="px-4 sm:px-6 py-4 font-medium text-[#111111]">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="rounded-xl border border-gray-200 bg-gray-50 p-2 text-gray-700 shrink-0">
                          <FileText className="h-4 w-4 stroke-[1.75]" />
                        </div>
                        <span className="font-medium text-sm">{getMonthName(slip.month)} {slip.year}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-xs font-medium text-emerald-600 hidden sm:table-cell">
                      +{formatIndianCurrency(slip.earnings.total)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-xs font-medium text-rose-600 hidden md:table-cell">
                      -{formatIndianCurrency(slip.deductions.total)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm font-semibold text-gray-900">
                      {formatIndianCurrency(slip.netSalary)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right">
                      <Link
                        href={`/employee/payroll/${slip._id.toString()}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] text-white text-xs font-semibold px-3 sm:px-4 py-1.5 hover:bg-black shadow-sm transition-all cursor-pointer"
                      >
                        View <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}