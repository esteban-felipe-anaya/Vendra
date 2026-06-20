import Box from "@mui/material/Box";
import StoreHeader from "@/components/store/StoreHeader";
import StoreFooter from "@/components/store/StoreFooter";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <StoreHeader />
      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>
      <StoreFooter />
    </Box>
  );
}
