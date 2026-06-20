"use client";
import { use } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid2";
import Skeleton from "@mui/material/Skeleton";
import { tokens } from "@/theme/tokens";
import { useShop, useProducts } from "@/lib/api/hooks";
import ProductCard from "@/components/store/ProductCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui";

export default function ShopDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const shopQ = useShop(slug);
  const shop = shopQ.data;
  const productsQ = useProducts(shop?.id ? { shop: shop.id } : {});

  if (shopQ.isLoading) {
    return (
      <>
        <Skeleton variant="rectangular" height={220} />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Skeleton width="40%" height={48} />
          <CardGridSkeleton count={8} />
        </Container>
      </>
    );
  }

  if (shopQ.isError || !shop) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <EmptyState
          title="Shop not found"
          subtitle={shopQ.error instanceof Error ? shopQ.error.message : undefined}
          action={
            <Button component={Link} href="/shops" variant="contained">
              All shops
            </Button>
          }
        />
      </Container>
    );
  }

  const list = productsQ.data ?? [];

  return (
    <>
      {/* Banner */}
      <Box
        sx={{
          height: { xs: 160, md: 240 },
          backgroundImage: shop.bannerUrl
            ? `url(${shop.bannerUrl})`
            : `linear-gradient(135deg, ${tokens.brand.primaryDark}, ${tokens.brand.primaryLight})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "flex-start", sm: "flex-end" }}
          sx={{ mt: { xs: "-44px", md: "-56px" }, mb: 3 }}
        >
          <Avatar
            src={shop.logoUrl ?? undefined}
            sx={{
              width: { xs: 80, md: 104 },
              height: { xs: 80, md: 104 },
              border: "4px solid #fff",
              bgcolor: "primary.main",
              fontSize: 36,
              fontWeight: 800,
            }}
          >
            {(shop.name ?? "S")[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ pb: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h4" fontWeight={800}>
                {shop.name}
              </Typography>
              {shop.status && <Chip size="small" label={shop.status} color="success" variant="outlined" />}
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
              <Rating value={Number(shop.ratingAvg ?? 0)} precision={0.5} size="small" readOnly />
              <Typography variant="body2" color="text.secondary">
                {Number(shop.ratingAvg ?? 0).toFixed(1)} · {shop.ratingCount ?? 0} reviews
              </Typography>
            </Stack>
          </Box>
        </Stack>

        {shop.description && (
          <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 760 }}>
            {shop.description}
          </Typography>
        )}

        <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
          Products
        </Typography>

        {productsQ.isLoading ? (
          <CardGridSkeleton count={8} />
        ) : list.length === 0 ? (
          <EmptyState title="No products yet" subtitle="This shop hasn't listed any products." />
        ) : (
          <Grid container spacing={2} sx={{ pb: 6 }}>
            {list.map((p) => (
              <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </>
  );
}
