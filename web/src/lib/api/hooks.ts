"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "./client";

/**
 * TanStack Query hooks over the typed Vendra API. These are the ONLY way pages fetch data — no mock
 * data anywhere. Mutations invalidate the relevant queries so the UI reflects server truth.
 */

// ---------- public catalog ----------
export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: async () => unwrap(await api.GET("/api/v1/categories", {})),
  });

export const useShops = () =>
  useQuery({
    queryKey: ["shops"],
    queryFn: async () => unwrap(await api.GET("/api/v1/shops", {})),
  });

export const useShop = (slug: string) =>
  useQuery({
    queryKey: ["shop", slug],
    queryFn: async () => unwrap(await api.GET("/api/v1/shops/{slug}", { params: { path: { slug } } })),
    enabled: !!slug,
  });

export const useProducts = (query: { category?: string; shop?: string; q?: string } = {}) =>
  useQuery({
    queryKey: ["products", query],
    queryFn: async () => unwrap(await api.GET("/api/v1/products", { params: { query } })),
  });

export const useProduct = (id: string) =>
  useQuery({
    queryKey: ["product", id],
    queryFn: async () => unwrap(await api.GET("/api/v1/products/{id}", { params: { path: { id } } })),
    enabled: !!id,
  });

// ---------- cart ----------
export const useCart = (enabled = true) =>
  useQuery({
    queryKey: ["cart"],
    queryFn: async () => unwrap(await api.GET("/api/v1/cart", {})),
    enabled,
  });

export function useCartMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["cart"] });
  return {
    add: useMutation({
      mutationFn: async (body: { productId: string; variantId?: string; quantity: number }) =>
        unwrap(await api.POST("/api/v1/cart/items", { body })),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) =>
        unwrap(
          await api.PATCH("/api/v1/cart/items/{itemId}", {
            params: { path: { itemId } },
            body: { quantity },
          }),
        ),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: async (itemId: string) =>
        unwrap(await api.DELETE("/api/v1/cart/items/{itemId}", { params: { path: { itemId } } })),
      onSuccess: invalidate,
    }),
  };
}

// ---------- orders ----------
export const useMyOrders = () =>
  useQuery({
    queryKey: ["orders"],
    queryFn: async () => unwrap(await api.GET("/api/v1/orders", {})),
  });

export const useOrder = (id: string, refetchMs?: number) =>
  useQuery({
    queryKey: ["order", id],
    queryFn: async () => unwrap(await api.GET("/api/v1/orders/{id}", { params: { path: { id } } })),
    enabled: !!id,
    refetchInterval: refetchMs,
  });

// ---------- account ----------
export const useMe = (enabled = true) =>
  useQuery({
    queryKey: ["me"],
    queryFn: async () => unwrap(await api.GET("/api/v1/me", {})),
    enabled,
  });

export const useAddresses = () =>
  useQuery({
    queryKey: ["addresses"],
    queryFn: async () => unwrap(await api.GET("/api/v1/me/addresses", {})),
  });

export const useWishlist = () =>
  useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => unwrap(await api.GET("/api/v1/me/wishlist", {})),
  });
