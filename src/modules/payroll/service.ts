import { payrollRepository } from "@/repositories/payroll.repository";
import { employeeRepository } from "@/repositories/employee.repository";
import { companyRepository } from "@/repositories/company.repository";
import { attendanceRepository } from "@/repositories/attendance.repository";
import { auditRepository } from "@/repositories/audit.repository";
import { notificationRepository } from "@/repositories/notification.repository";
import { emailService } from "@/services/email";
import mongoose, { Types } from "mongoose";
import { format, startOfMonth, getDaysInMonth } from "date-fns";

export class PayrollService {
  [x: string]: any;
  /**
   * Helper utility to convert a numeric month index to an English text descriptor.
   */
  private getMonthName(month: number): string {
    return format(new Date(2026, month - 1, 1), "MMMM");
  }

  /**
   * Generates or refreshes draft payroll structures for all active corporate workers.
   */
  async generateMonthlyPayroll(adminUserId: string, month: number, year: number) {
    const companySettings = await companyRepository.get();
    if (!companySettings) {
      throw new Error("Company configuration parameters must be defined before running payroll engines.");
    }

    const activeEmployees = await employeeRepository.findActiveEmployees();
    if (activeEmployees.length === 0) {
      throw new Error("No active employee workforce files located for processing.");
    }

    const processedRecords = [];

    for (const employee of activeEmployees) {
      // Determine the effective attendance window start for this employee.
      // First month: start from joiningDate; subsequent months: start from month start.
      const monthStart = startOfMonth(new Date(year, month - 1));
      const joiningDate = employee.joiningDate ? new Date(employee.joiningDate) : null;
      const isFirstMonth =
        joiningDate &&
        joiningDate.getFullYear() === year &&
        joiningDate.getMonth() === month - 1;
      const effectiveStartDate = isFirstMonth ? joiningDate : undefined;

      // 1. Fetch monthly attendance telemetry statistics
      const summaryAggregation = await attendanceRepository.getMonthlySummary(
        employee._id.toString(),
        month,
        year,
        effectiveStartDate
      );

      const attendanceSummary = summaryAggregation[0] || {
        presentDays: 0,
        absentDays: 0,
        leaveDays: 0,
        halfDays: 0,
        holidays: 0,
        totalOvertimeHours: 0,
        totalUndertimeHours: 0,
        totalWorkHours: 0,
      };

      // 2. Financial Core Calculations — pro-rate for first month
      const fullMonthDays = getDaysInMonth(new Date(year, month - 1));
      const baseGross = employee.grossSalary || 0;

      // If joining mid-month, pro-rate the base gross proportionally
      const proRatedGross = isFirstMonth && joiningDate
        ? parseFloat((baseGross * ((fullMonthDays - joiningDate.getDate() + 1) / fullMonthDays)).toFixed(2))
        : baseGross;

      const dailyRate = proRatedGross / (isFirstMonth && joiningDate
        ? (fullMonthDays - joiningDate.getDate() + 1)
        : 30);
      const hourlyRate = dailyRate / (companySettings.workingHoursPolicy?.totalDailyHours || 9);

      // HRA earnings
      const hraAmount = (employee.hraEnabled && employee.hraAmount) ? employee.hraAmount : 0;
      const proRatedHra = isFirstMonth && joiningDate
        ? parseFloat((hraAmount * ((fullMonthDays - joiningDate.getDate() + 1) / fullMonthDays)).toFixed(2))
        : hraAmount;

      // Overtime Earnings computation
      const multiplier = employee.overtimeMultiplier || companySettings.overtimeMultiplier || 1.5;
      const overtimePay = parseFloat((attendanceSummary.totalOvertimeHours * hourlyRate * multiplier).toFixed(2));

      // Leave deduction: only days exceeding the free monthly allowance are deducted.
      // HOLIDAY days are fully paid — not deducted.
      const freeLeavesAllowed = companySettings.maxLeavesPerMonth ?? 2;
      const chargeableLeaveDays = Math.max(0, (attendanceSummary.leaveDays || 0) - freeLeavesAllowed);
      const leaveDeduction = parseFloat(((attendanceSummary.absentDays + chargeableLeaveDays) * dailyRate).toFixed(2));
      const undertimeDeduction = parseFloat((attendanceSummary.totalUndertimeHours * hourlyRate).toFixed(2));

      // Total Gross Accumulation (base + HRA + overtime)
      const grossEarned = parseFloat((proRatedGross + proRatedHra + overtimePay).toFixed(2));

      // Statutory Retention Deductions
      const pfDeduction = parseFloat((grossEarned * (companySettings.pfPercentage / 100)).toFixed(2));
      const taxDeduction = parseFloat((grossEarned * (companySettings.taxPercentage / 100)).toFixed(2));
      const totalDeductions = parseFloat((leaveDeduction + undertimeDeduction + pfDeduction + taxDeduction).toFixed(2));

      // Final Net Remuneration Settlement
      const netSalary = parseFloat((grossEarned - totalDeductions).toFixed(2));

      const payrollData = {
        employeeId: employee._id as mongoose.Types.ObjectId,
        month,
        year,
        status: "GENERATED" as const,
        earnings: {
          grossSalary: proRatedGross,
          hraAmount: proRatedHra,
          overtimePay,
          bonus: 0,
          incentives: 0,
          adjustments: 0,
          total: grossEarned,
        },
        deductions: {
          undertimeDeduction,
          leaveDeduction,
          tax: taxDeduction,
          pf: pfDeduction,
          otherDeductions: 0,
          total: totalDeductions,
        },
        netSalary: netSalary < 0 ? 0 : netSalary,
        attendanceSummary: {
          totalWorkingDays: 26,
          presentDays: attendanceSummary.presentDays,
          absentDays: attendanceSummary.absentDays,
          leaveDays: attendanceSummary.leaveDays,
          paidLeaveDays: Math.min(attendanceSummary.leaveDays || 0, freeLeavesAllowed),
          chargeableLeaveDays,
          halfDays: attendanceSummary.halfDays,
          overtimeHours: attendanceSummary.totalOvertimeHours,
          undertimeHours: attendanceSummary.totalUndertimeHours,
        },
        generatedAt: new Date(),
        generatedBy: new Types.ObjectId(adminUserId) as any,
      };

      // Persist or overwrite tracking record instance maps
      const record = await payrollRepository.upsert(
        employee._id.toString(),
        month,
        year,
        payrollData
      );
      processedRecords.push(record);
    }

    await auditRepository.log(
      adminUserId,
      "SALARY_GENERATED",
      `Batch payroll engine execution completed for period ${this.getMonthName(month)} ${year}. Records compiled: ${processedRecords.length}`
    );

    return { processedCount: processedRecords.length };
  }

  /**
   * Advances individual generated accounts past verification parameters into APPROVED status states.
   */
  async approvePayroll(adminUserId: string, payrollId: string) {
    const record = await payrollRepository.findById(payrollId);
    if (!record || record.status !== "GENERATED") {
      throw new Error("Target payroll slip must reside within a valid GENERATED phase state to trigger approval.");
    }

    const updated = await payrollRepository.updateStatus(payrollId, "APPROVED", {
      approvedAt: new Date(),
      approvedBy: new Types.ObjectId(adminUserId) as any,
    });

    await auditRepository.log(
      adminUserId,
      "SALARY_APPROVED",
      `Payroll item entry reference ID ${payrollId} authorized for onward transmission.`
    );

    return updated;
  }

  /**
   * Finalizes accounts by triggering RELEASED status states, updating data visualization, and sending notification emails.
   */
  async releasePayroll(adminUserId: string, payrollId: string) {
    const record = await payrollRepository.findById(payrollId);
    if (!record || record.status !== "APPROVED") {
      throw new Error("Target payroll slip must be structurally APPROVED prior to dispatch release execution operations.");
    }

    const employee = await employeeRepository.findById(record.employeeId.toString());
    if (!employee) throw new Error("Linked employee reference document mapping is corrupted or unresolvable.");

    const updated = await payrollRepository.updateStatus(payrollId, "RELEASED", {
      releasedAt: new Date(),
      releasedBy: new Types.ObjectId(adminUserId) as any,
    });

    const periodMonthName = this.getMonthName(record.month);

    // 1. Dispatch in-app alerts system payload items
    await notificationRepository.create({
      userId: employee.userId as mongoose.Types.ObjectId,
      type: "SALARY_RELEASED",
      title: "Salary Slip Dispatched",
      message: `Your official corporate earnings payslip documentation for ${periodMonthName} ${record.year} is now online.`,
    });

    // 2. Dispatch external mail components cleanly
    emailService.sendPayrollReleasedEmail(
      employee.email,
      employee.fullName,
      periodMonthName,
      record.year
    ).catch(err => console.error("Transactional salary alert mail routine failed to execute:", err));

    await auditRepository.log(
      adminUserId,
      "SALARY_RELEASED",
      `Payslip ledger issued securely to employee user profile ${employee.fullName} for period ${periodMonthName} ${record.year}.`
    );

    return updated;
  }

  /**
   * Resolves safe restricted ledger queries checking user role clearances.
   */
  async getEmployeePayslipArchive(userId: string) {
    const employee = await employeeRepository.findByUserId(userId);
    if (!employee) throw new Error("Worker data matching session references cannot be extracted.");

    // Strict constraint rule check validation protection logic enforcement: Employees only see RELEASED slips
    return payrollRepository.findReleasedByEmployee(employee._id.toString());
  }
}

export const payrollService = new PayrollService();