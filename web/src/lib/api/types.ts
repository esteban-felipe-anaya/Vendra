import type { components } from "./schema";

type S = components["schemas"];

export type ProductDto = S["ProductDto"];
export type ProductDetailDto = S["ProductDetailDto"];
export type ShopDto = S["ShopDto"];
export type CategoryDto = S["CategoryDto"];
export type VariantDto = S["VariantDto"];
export type ReviewDto = S["ReviewDto"];
export type CartDto = S["CartDto"];
export type CartItemDto = S["CartItemDto"];
export type CartShopGroupDto = S["CartShopGroupDto"];
export type CheckoutQuoteDto = S["CheckoutQuoteDto"];
export type CheckoutResponse = S["CheckoutResponse"];
export type OrderDto = S["OrderDto"];
export type SubOrderDto = S["SubOrderDto"];
export type OrderItemDto = S["OrderItemDto"];
export type DeliveryDto = S["DeliveryDto"];
export type LocationDto = S["LocationDto"];
export type AddressDto = S["AddressDto"];
export type AddressRequest = S["AddressRequest"];
export type ProfileDto = S["ProfileDto"];
export type NotificationDto = S["NotificationDto"];
export type ShopDashboardDto = S["ShopDashboardDto"];
export type ProductRequest = S["ProductRequest"];
export type UploadUrlResponse = S["UploadUrlResponse"];
