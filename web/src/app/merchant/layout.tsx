import type { Metadata } from "next";
import MerchantShell from "@/components/merchant/MerchantShell";

export const metadata: Metadata = {
  title: { default: "Merchant portal", template: "%s · Merchant · Vendra" },
};

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  return <MerchantShell>{children}</MerchantShell>;
}
