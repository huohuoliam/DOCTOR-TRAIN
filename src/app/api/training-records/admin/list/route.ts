import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

function verifyAdminToken(request: Request): boolean {
  const token = request.headers.get("X-Admin-Token");
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64").toString();
    return decoded.startsWith("admin:");
  } catch {
    return false;
  }
}

// 管理后台列表（带筛选和分页）
export async function GET(request: Request) {
  try {
    if (!verifyAdminToken(request)) {
      return NextResponse.json(
        { success: false, error: "未授权" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") || "20", 10);
    const department = searchParams.get("department");
    const doctorName = searchParams.get("doctorName");
    const status = searchParams.get("status");

    const db = getSupabaseClient();

    let query = db.from("training_records").select("*", { count: "exact" });

    if (department) {
      query = query.eq("department", department);
    }
    if (doctorName) {
      query = query.ilike("doctor_name", `%${doctorName}%`);
    }
    if (status) {
      query = query.eq("status", status);
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    });
  } catch (error: any) {
    console.error("[training-records admin list] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "获取列表失败" },
      { status: 500 }
    );
  }
}
