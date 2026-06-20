"use client";
import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Alert from "@mui/material/Alert";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { useCategories, useShops, useProducts } from "@/lib/api/hooks";
import ProductCard from "@/components/store/ProductCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui";

export default function ProductsBrowser() {
  const params = useSearchParams();
  const router = useRouter();

  const q = params.get("q") ?? undefined;
  const category = params.get("category") ?? undefined;
  const shop = params.get("shop") ?? undefined;

  const categories = useCategories();
  const shops = useShops();
  const products = useProducts({ q, category, shop });

  const setParam = (key: string, value?: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && next.get(key) !== value) next.set(key, value);
    else next.delete(key);
    router.push(`/products?${next.toString()}`);
  };

  const activeCount = useMemo(
    () => [q, category, shop].filter(Boolean).length,
    [q, category, shop],
  );

  const list = products.data ?? [];

  const Filters = (
    <Stack spacing={3}>
      <Box>
        <Typography variant="overline" color="text.secondary">
          Categories
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
          {(categories.data ?? []).map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              clickable
              color={category === c.id ? "primary" : "default"}
              variant={category === c.id ? "filled" : "outlined"}
              onClick={() => setParam("category", c.id)}
            />
          ))}
        </Stack>
      </Box>
      <Divider />
      <Box>
        <Typography variant="overline" color="text.secondary">
          Shops
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
          {(shops.data ?? []).map((s) => (
            <Chip
              key={s.id}
              label={s.name}
              clickable
              color={shop === s.id ? "primary" : "default"}
              variant={shop === s.id ? "filled" : "outlined"}
              onClick={() => setParam("shop", s.id)}
            />
          ))}
        </Stack>
      </Box>
      {activeCount > 0 && (
        <Button onClick={() => router.push("/products")} size="small">
          Clear all filters
        </Button>
      )}
    </Stack>
  );

  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="baseline"
        flexWrap="wrap"
        sx={{ mb: 3 }}
      >
        <Typography variant="h4" fontWeight={800}>
          {q ? `Results for “${q}”` : "All products"}
        </Typography>
        {!products.isLoading && (
          <Typography color="text.secondary">{list.length} items</Typography>
        )}
      </Stack>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, position: { md: "sticky" }, top: 88 }}>
            {Filters}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 9 }}>
          {products.isError ? (
            <Alert severity="error">
              {products.error instanceof Error ? products.error.message : "Failed to load products."}
            </Alert>
          ) : products.isLoading ? (
            <CardGridSkeleton count={9} />
          ) : list.length === 0 ? (
            <EmptyState
              icon={<SearchOffIcon fontSize="inherit" />}
              title="No products found"
              subtitle="Try removing some filters or searching for something else."
              action={
                <Button variant="contained" onClick={() => router.push("/products")}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <Grid container spacing={2}>
              {list.map((p) => (
                <Grid key={p.id} size={{ xs: 6, sm: 4 }}>
                  <ProductCard product={p} />
                </Grid>
              ))}
            </Grid>
          )}
        </Grid>
      </Grid>
    </>
  );
}
