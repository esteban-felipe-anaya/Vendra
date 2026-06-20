"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "./client";
import { supabase } from "../supabase/client";
import type {
  ShopDto,
  ShopDashboardDto,
  ProductDto,
  ProductRequest,
  SubOrderDto,
  CategoryDto,
  UploadUrlResponse,
} from "./types";

/* ------------------------------------------------------------------ */
/* Query keys                                                          */
/* ------------------------------------------------------------------ */
export const merchantKeys = {
  shop: ["merchant", "shop"] as const,
  dashboard: ["merchant", "dashboard"] as const,
  products: ["merchant", "products"] as const,
  orders: ["merchant", "orders"] as const,
  categories: ["merchant", "categories"] as const,
  onboardingStatus: ["merchant", "onboarding", "status"] as const,
};

/* ------------------------------------------------------------------ */
/* Shop                                                                */
/* ------------------------------------------------------------------ */
export function useMyShop(enabled = true) {
  return useQuery({
    queryKey: merchantKeys.shop,
    enabled,
    queryFn: async () => unwrap(await api.GET("/api/v1/shop", {})) as ShopDto,
  });
}

export interface UpdateShopInput {
  name?: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
}

export function useUpdateShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: UpdateShopInput) =>
      unwrap(await api.PATCH("/api/v1/shop", { body })) as ShopDto,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: merchantKeys.shop });
    },
  });
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */
export function useShopDashboard(enabled = true) {
  return useQuery({
    queryKey: merchantKeys.dashboard,
    enabled,
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/shop/dashboard", {})) as ShopDashboardDto,
  });
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */
export function useMyProducts(enabled = true) {
  return useQuery({
    queryKey: merchantKeys.products,
    enabled,
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/shop/products", {})) as ProductDto[],
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: ProductRequest) =>
      unwrap(await api.POST("/api/v1/shop/products", { body })) as ProductDto,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: merchantKeys.products });
      qc.invalidateQueries({ queryKey: merchantKeys.dashboard });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: ProductRequest }) =>
      unwrap(
        await api.PUT("/api/v1/shop/products/{id}", {
          params: { path: { id } },
          body,
        }),
      ) as ProductDto,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: merchantKeys.products });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await api.DELETE("/api/v1/shop/products/{id}", {
          params: { path: { id } },
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: merchantKeys.products });
      qc.invalidateQueries({ queryKey: merchantKeys.dashboard });
    },
  });
}

export function useAddProductImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, url }: { id: string; url: string }) =>
      unwrap(
        await api.POST("/api/v1/shop/products/{id}/images", {
          params: { path: { id } },
          body: { url },
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: merchantKeys.products });
    },
  });
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */
export function useCategories(enabled = true) {
  return useQuery({
    queryKey: merchantKeys.categories,
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/categories", {})) as CategoryDto[],
  });
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */
export function useShopOrders(enabled = true, refetchInterval?: number) {
  return useQuery({
    queryKey: merchantKeys.orders,
    enabled,
    refetchInterval,
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/shop/orders", {})) as SubOrderDto[],
  });
}

export function useTransitionOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ subOrderId, to }: { subOrderId: string; to: string }) =>
      unwrap(
        await api.POST("/api/v1/shop/orders/{subOrderId}/transition", {
          params: { path: { subOrderId } },
          body: { to },
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: merchantKeys.orders });
      qc.invalidateQueries({ queryKey: merchantKeys.dashboard });
    },
  });
}

/* ------------------------------------------------------------------ */
/* Stripe Connect onboarding                                           */
/* ------------------------------------------------------------------ */
export function useOnboardingStatus(enabled = true) {
  return useQuery({
    queryKey: merchantKeys.onboardingStatus,
    enabled,
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/shop/onboarding/status", {})) as {
        payoutsEnabled?: boolean;
      },
  });
}

export function useCreateOnboardingLink() {
  return useMutation({
    mutationFn: async () =>
      unwrap(await api.POST("/api/v1/shop/onboarding/link", {})) as {
        url?: string;
      },
  });
}

/* ------------------------------------------------------------------ */
/* Image upload: sign -> uploadToSignedUrl -> publicUrl                */
/* ------------------------------------------------------------------ */
export type UploadBucket = "products" | "shops";

/** Signs an upload URL, pushes the file to Supabase storage, returns the public URL. */
export async function uploadImage(bucket: UploadBucket, file: File): Promise<string> {
  const signed = unwrap(
    await api.POST("/api/v1/uploads/sign", {
      body: { bucket, filename: file.name },
    }),
  ) as UploadUrlResponse;

  if (!signed.path || !signed.token) {
    throw new Error("Upload could not be signed");
  }

  const { error } = await supabase.storage
    .from(bucket)
    .uploadToSignedUrl(signed.path, signed.token, file);

  if (error) throw error;

  if (!signed.publicUrl) {
    throw new Error("Upload did not return a public URL");
  }
  return signed.publicUrl;
}

export function useUploadImage() {
  return useMutation({
    mutationFn: ({ bucket, file }: { bucket: UploadBucket; file: File }) =>
      uploadImage(bucket, file),
  });
}
