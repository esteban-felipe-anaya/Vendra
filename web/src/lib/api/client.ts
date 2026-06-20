"use client";
import createClient from "openapi-fetch";
import type { paths } from "./schema";
import { supabase } from "../supabase/client";

/**
 * Typed client for the Vendra Spring Boot API, generated from docs/openapi.json. Attaches the
 * Supabase JWT to every request so the backend can verify + authorize by role. No mock data — every
 * call hits the real API.
 */
export const api = createClient<paths>({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
});

// Inject the current Supabase access token on each request.
api.use({
  async onRequest({ request }) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      request.headers.set("Authorization", `Bearer ${session.access_token}`);
    }
    return request;
  },
});

/** Throw on API errors so TanStack Query surfaces them. */
export function unwrap<T>(res: { data?: T; error?: unknown; response: Response }): T {
  if (res.error || !res.response.ok) {
    const msg =
      (res.error as { message?: string } | undefined)?.message ??
      `Request failed (${res.response.status})`;
    throw new Error(msg);
  }
  return res.data as T;
}
