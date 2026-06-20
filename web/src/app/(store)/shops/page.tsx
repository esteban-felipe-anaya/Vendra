"use client";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid2";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { useShops } from "@/lib/api/hooks";
import ShopCard from "@/components/store/ShopCard";
import { EmptyState } from "@/components/ui";

export default function ShopsPage() {
  const shops = useShops();
  const list = shops.data ?? [];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Shops
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Browse approved shops on the Vendra marketplace.
      </Typography>

      {shops.isError ? (
        <Alert severity="error">
          {shops.error instanceof Error ? shops.error.message : "Failed to load shops."}
        </Alert>
      ) : shops.isLoading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
              <Skeleton variant="rounded" height={220} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : list.length === 0 ? (
        <EmptyState icon={<StorefrontIcon fontSize="inherit" />} title="No shops yet" />
      ) : (
        <Grid container spacing={2}>
          {list.map((s) => (
            <Grid key={s.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <ShopCard shop={s} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
