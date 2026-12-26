import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const CreateAuditSchema = z.object({
  title: z.string().min(1),
  location: z.string().default("India"),
  riskScore: z.number().int().min(0).max(100),
  riskVerdict: z.enum(["CRITICAL", "HIGH", "MODERATE", "LOW"]),
  grossArea: z.string().default(""),
  netArea: z.string().default(""),
  hiddenFeesInr: z.number().nonnegative().default(0),
  certificateHash: z.string().min(1),
});

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error: "Supabase is not configured.",
          code: "SUPABASE_NOT_CONFIGURED",
          retryable: false,
        },
        { status: 500 }
      );
    }

    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED", retryable: false },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("audits")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message, code: "DB_QUERY_ERROR", retryable: true },
        { status: 500 }
      );
    }

    const audits = (data ?? []).map((row) => ({
      id: row.id as string,
      title: row.title as string,
      location: (row.location as string) ?? "",
      mode: (row.mode as "demo" | "live") ?? "live",
      status: (row.status as "processing" | "completed" | "failed") ?? "completed",
      riskScore: (row.risk_score as number) ?? 0,
      riskVerdict:
        (row.risk_level as "CRITICAL" | "HIGH" | "MODERATE" | "LOW") ??
        "MODERATE",
      grossArea: (row.gross_area as string) ?? "",
      netArea: (row.net_area as string) ?? "",
      hiddenFeesInr: Number(row.hidden_fees_inr ?? 0),
      certificateHash: (row.certificate_hash as string) ?? "",
      createdAt: row.created_at as string,
    }));

    return NextResponse.json({ audits, mode: "live" });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to list audits";
    return NextResponse.json(
      { error: msg, code: "AUDITS_LIST_ERROR", retryable: true },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error: "Supabase is not configured.",
          code: "SUPABASE_NOT_CONFIGURED",
          retryable: false,
        },
        { status: 500 }
      );
    }

    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED", retryable: false },
        { status: 401 }
      );
    }

    const body: unknown = await req.json();
    const parsed = CreateAuditSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid audit payload",
          code: "BAD_REQUEST",
          retryable: false,
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("audits")
      .insert({
        user_id: user.id,
        title: parsed.data.title,
        location: parsed.data.location,
        mode: "live",
        status: "completed",
        risk_score: parsed.data.riskScore,
        risk_level: parsed.data.riskVerdict,
        gross_area: parsed.data.grossArea,
        net_area: parsed.data.netArea,
        hidden_fees_inr: parsed.data.hiddenFeesInr,
        certificate_hash: parsed.data.certificateHash,
      })
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        {
          error: error?.message ?? "Failed to create audit",
          code: "DB_INSERT_ERROR",
          retryable: true,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ audit: data, mode: "live" }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create audit";
    return NextResponse.json(
      { error: msg, code: "AUDIT_CREATE_ERROR", retryable: true },
      { status: 500 }
    );
  }
}
