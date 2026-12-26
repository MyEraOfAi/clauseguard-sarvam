import { z } from "zod";

const SarvamEnvSchema = z.object({
  SARVAM_API_KEY: z
    .string()
    .min(1, "SARVAM_API_KEY is required when DEMO_MODE=false."),
  SARVAM_BASE_URL: z.string().url().default("https://api.sarvam.ai"),
});

const SupabasePublicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url("NEXT_PUBLIC_SUPABASE_URL must be a valid Supabase URL."),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required."),
});

const SupabaseServiceEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1, "SUPABASE_SERVICE_ROLE_KEY is required on the server."),
});

export function isDemoMode(): boolean {
  return (
    process.env.DEMO_MODE === "true" ||
    process.env.NEXT_PUBLIC_DEMO_MODE === "true"
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getSarvamConfig(): { apiKey: string; baseUrl: string } {
  const parsed = SarvamEnvSchema.safeParse({
    SARVAM_API_KEY: process.env.SARVAM_API_KEY,
    SARVAM_BASE_URL: process.env.SARVAM_BASE_URL || "https://api.sarvam.ai",
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid Sarvam env.");
  }
  return {
    apiKey: parsed.data.SARVAM_API_KEY,
    baseUrl: parsed.data.SARVAM_BASE_URL,
  };
}

export function getSupabasePublicConfig(): { url: string; anonKey: string } {
  const parsed = SupabasePublicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Invalid Supabase public env."
    );
  }
  return {
    url: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getSupabaseServiceConfig(): {
  url: string;
  serviceRoleKey: string;
} {
  const pub = getSupabasePublicConfig();
  const parsed = SupabaseServiceEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Invalid Supabase service env."
    );
  }
  return {
    url: pub.url,
    serviceRoleKey: parsed.data.SUPABASE_SERVICE_ROLE_KEY,
  };
}
