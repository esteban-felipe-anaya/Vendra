"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Grid from "@mui/material/Grid2";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { alpha } from "@mui/material/styles";
import { tokens } from "@/theme/tokens";
import { useCategories, useShops, useProducts } from "@/lib/api/hooks";
import ProductCard from "@/components/store/ProductCard";
import ShopCard from "@/components/store/ShopCard";
import { CardGridSkeleton } from "@/components/ui";

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function Section({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      component={motion.section}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={reveal}
      sx={{ mt: { xs: 5, md: 8 } }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2 }}>
        <Typography variant="h5" fontWeight={800}>
          {title}
        </Typography>
        {href && (
          <Button component={Link} href={href} endIcon={<ArrowForwardIcon />} size="small">
            See all
          </Button>
        )}
      </Stack>
      {children}
    </Box>
  );
}

export default function HomePage() {
  const categories = useCategories();
  const shops = useShops();
  const products = useProducts();

  const featuredShops = (shops.data ?? []).slice(0, 6);
  const popular = (products.data ?? []).slice(0, 12);

  return (
    <>
      {/* Hero */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${tokens.brand.primaryDarker}, ${tokens.brand.primary} 55%, ${tokens.brand.primaryLight})`,
          color: "#fff",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            opacity: 0.18,
            background:
              "radial-gradient(circle at 80% 20%, #fff 0, transparent 35%), radial-gradient(circle at 10% 90%, #fff 0, transparent 30%)",
          }}
        />
        <Container maxWidth="lg" sx={{ position: "relative", py: { xs: 7, md: 12 } }}>
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            sx={{ maxWidth: 640 }}
          >
            <Chip
              label="Multi-shop marketplace"
              sx={{ bgcolor: alpha("#fff", 0.18), color: "#fff", fontWeight: 700, mb: 2 }}
            />
            <Typography
              variant="h2"
              fontWeight={900}
              sx={{ lineHeight: 1.05, fontSize: { xs: "2.4rem", md: "3.6rem" } }}
            >
              Everything you love, from shops near you.
            </Typography>
            <Typography sx={{ mt: 2, mb: 4, opacity: 0.92, fontSize: { xs: "1rem", md: "1.2rem" } }}>
              Discover thousands of products across independent shops, checkout once, and track every
              delivery live on the map.
            </Typography>
            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
              <Button
                component={Link}
                href="/products"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ bgcolor: "#fff", color: tokens.brand.primary, "&:hover": { bgcolor: "#f1f1f1" } }}
              >
                Start shopping
              </Button>
              <Button
                component={Link}
                href="/shops"
                variant="outlined"
                size="large"
                sx={{ borderColor: alpha("#fff", 0.5), color: "#fff" }}
              >
                Browse shops
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
        {/* Categories strip */}
        <Section title="Shop by category">
          {categories.isLoading ? (
            <Stack direction="row" spacing={1.5} sx={{ overflowX: "auto", pb: 1 }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" width={120} height={44} sx={{ borderRadius: 999 }} />
              ))}
            </Stack>
          ) : (
            <Stack direction="row" spacing={1.5} sx={{ overflowX: "auto", pb: 1, scrollbarWidth: "thin" }}>
              {(categories.data ?? []).map((c) => (
                <Chip
                  key={c.id}
                  component={Link}
                  href={`/products?category=${c.id}`}
                  clickable
                  label={c.name}
                  sx={{
                    px: 1,
                    py: 2.5,
                    fontWeight: 600,
                    borderRadius: 999,
                    bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
                    "&:hover": { bgcolor: (t) => alpha(t.palette.primary.main, 0.16) },
                  }}
                />
              ))}
            </Stack>
          )}
        </Section>

        {/* Featured shops */}
        <Section title="Featured shops" href="/shops">
          {shops.isLoading ? (
            <Grid container spacing={2}>
              {Array.from({ length: 3 }).map((_, i) => (
                <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Skeleton variant="rounded" height={220} sx={{ borderRadius: 3 }} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Grid container spacing={2}>
              {featuredShops.map((s) => (
                <Grid key={s.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <ShopCard shop={s} />
                </Grid>
              ))}
            </Grid>
          )}
        </Section>

        {/* Popular products */}
        <Section title="Popular products" href="/products">
          {products.isLoading ? (
            <CardGridSkeleton count={8} />
          ) : (
            <Grid container spacing={2}>
              {popular.map((p) => (
                <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
                  <ProductCard product={p} />
                </Grid>
              ))}
            </Grid>
          )}
        </Section>
      </Container>
    </>
  );
}
