import { afterEach, describe, expect, it } from "vitest";
import {
  getSarvamConfig,
  getSupabasePublicConfig,
  getSupabaseServiceConfig,
  isDemoMode,
} from "@/lib/env";

describe("Production Environment Validation", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("defaults DEMO_MODE to false when unset", () => {
    delete process.env.DEMO_MODE;
    delete process.env.NEXT_PUBLIC_DEMO_MODE;
    expect(isDemoMode()).toBe(false);
  });

  it("fails loudly when SARVAM_API_KEY is missing", () => {
    process.env.SARVAM_API_KEY = "";
    expect(() => getSarvamConfig()).toThrow(/SARVAM_API_KEY/);
  });

  it("fails loudly when Supabase public or service keys are missing", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "";
    expect(() => getSupabasePublicConfig()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
    expect(() => getSupabaseServiceConfig()).toThrow();
  });
});
