"use client";
import { createBrowserClient } from "@supabase/ssr";

// Fallbacks keep `next build` from throwing during static prerender when env is absent.
// At runtime the real NEXT_PUBLIC_* values are inlined; set them in .env.local before building.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost:54321";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "public-anon-key-placeholder";

/** Browser Supabase client — handles auth (sign in/up) and Realtime subscriptions. */
export const supabase = createBrowserClient(url, anonKey);
