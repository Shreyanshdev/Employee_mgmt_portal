import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { verifyAccessToken } from "@/lib/jwt";
import { employeeRepository } from "@/repositories/employee.repository";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("hrflow_access")?.value;
    const session = token ? verifyAccessToken(token) : null;

    if (!session || session.role !== "ADMIN") {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    const allowed: Record<string, unknown> = {};
    if (typeof body.hraEnabled === "boolean") allowed.hraEnabled = body.hraEnabled;
    if (typeof body.hraAmount === "number") allowed.hraAmount = body.hraAmount;

    if (Object.keys(allowed).length === 0) {
      return Response.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const updated = await employeeRepository.update(id, { $set: allowed });
    if (!updated) return Response.json({ error: "Employee not found" }, { status: 404 });

    return Response.json({ success: true, data: updated }, { status: 200 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 400 });
  }
}
