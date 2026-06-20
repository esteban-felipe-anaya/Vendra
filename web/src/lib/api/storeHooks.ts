"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "./client";
import type { AddressRequest } from "./types";

/**
 * Extra hooks for storefront endpoints not exposed by the shared hooks.ts (which a parallel agent
 * owns). Every call hits the real Vendra API via the typed client — no mock data.
 */

// ---------- notifications ----------
export const useNotifications = (enabled = true) =>
  useQuery({
    queryKey: ["notifications"],
    queryFn: async () => unwrap(await api.GET("/api/v1/me/notifications", {})),
    enabled,
  });

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST("/api/v1/me/notifications/{id}/read", { params: { path: { id } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

// ---------- profile ----------
export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { fullName?: string; phone?: string; avatarUrl?: string }) =>
      unwrap(await api.PATCH("/api/v1/me", { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}

// ---------- addresses ----------
export function useAddressMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["addresses"] });
  return {
    create: useMutation({
      mutationFn: async (body: AddressRequest) =>
        unwrap(await api.POST("/api/v1/me/addresses", { body })),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: async ({ id, body }: { id: string; body: AddressRequest }) =>
        unwrap(await api.PUT("/api/v1/me/addresses/{id}", { params: { path: { id } }, body })),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: async (id: string) =>
        unwrap(await api.DELETE("/api/v1/me/addresses/{id}", { params: { path: { id } } })),
      onSuccess: invalidate,
    }),
  };
}

// ---------- wishlist ----------
export function useWishlistMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["wishlist"] });
  return {
    add: useMutation({
      mutationFn: async (productId: string) =>
        unwrap(
          await api.POST("/api/v1/me/wishlist/{productId}", {
            params: { path: { productId } },
          }),
        ),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: async (productId: string) =>
        unwrap(
          await api.DELETE("/api/v1/me/wishlist/{productId}", {
            params: { path: { productId } },
          }),
        ),
      onSuccess: invalidate,
    }),
  };
}

// ---------- reviews ----------
export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { productId: string; rating: number; title?: string; body?: string }) =>
      unwrap(await api.POST("/api/v1/reviews", { body })),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["product", vars.productId] });
    },
  });
}

// ---------- orders ----------
export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST("/api/v1/orders/{id}/cancel", { params: { path: { id } } })),
    onSuccess: (_d, id) => {
      qc.invalidateQueries({ queryKey: ["order", id] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// ---------- checkout ----------
export const useCheckoutQuote = (promoCode?: string, enabled = true) =>
  useQuery({
    queryKey: ["checkout-quote", promoCode ?? ""],
    queryFn: async () =>
      unwrap(
        await api.GET("/api/v1/checkout/quote", {
          params: { query: promoCode ? { promoCode } : {} },
        }),
      ),
    enabled,
  });

export function usePlaceOrder() {
  return useMutation({
    mutationFn: async (body: { addressId: string; promoCode?: string }) =>
      unwrap(await api.POST("/api/v1/checkout", { body })),
  });
}
