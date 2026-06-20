import { Suspense } from "react";
import Container from "@mui/material/Container";
import { CardGridSkeleton } from "@/components/ui";
import ProductsBrowser from "./ProductsBrowser";

export default function ProductsPage() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Suspense fallback={<CardGridSkeleton count={12} />}>
        <ProductsBrowser />
      </Suspense>
    </Container>
  );
}
