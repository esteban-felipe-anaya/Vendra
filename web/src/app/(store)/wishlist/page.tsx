"use client";
import { useState } from "react";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid2";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Rating from "@mui/material/Rating";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useWishlist, useCartMutations } from "@/lib/api/hooks";
import { useWishlistMutations } from "@/lib/api/storeHooks";
import { money } from "@/lib/format";
import { EmptyState } from "@/components/ui";
import SignInPrompt from "@/components/store/SignInPrompt";

export default function WishlistPage() {
  const { session, loading } = useAuth();
  const wishlistQ = useWishlist();
  const { remove } = useWishlistMutations();
  const { add } = useCartMutations();
  const [toast, setToast] = useState<string | null>(null);

  if (loading) return null;
  if (!session) {
    return (
      <Container maxWidth="lg">
        <SignInPrompt title="Your wishlist" subtitle="Sign in to view saved products." />
      </Container>
    );
  }

  const list = wishlistQ.data ?? [];

  const addToCart = async (productId: string) => {
    try {
      await add.mutateAsync({ productId, quantity: 1 });
      setToast("Added to cart");
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Could not add to cart");
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Wishlist
      </Typography>

      {wishlistQ.isError ? (
        <Alert severity="error">
          {wishlistQ.error instanceof Error ? wishlistQ.error.message : "Failed to load wishlist."}
        </Alert>
      ) : wishlistQ.isLoading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
              <Skeleton variant="rounded" height={260} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : list.length === 0 ? (
        <EmptyState
          icon={<FavoriteBorderIcon fontSize="inherit" />}
          title="Your wishlist is empty"
          subtitle="Tap the heart on products to save them here."
          action={
            <Button component={Link} href="/products" variant="contained">
              Discover products
            </Button>
          }
        />
      ) : (
        <Grid container spacing={2}>
          {list.map((p) => (
            <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <Box sx={{ position: "relative" }}>
                  <CardActionArea component={Link} href={`/products/${p.id}`}>
                    <Box
                      sx={{
                        aspectRatio: "1 / 1",
                        backgroundImage: `url(${p.imageUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        bgcolor: "grey.100",
                      }}
                    />
                  </CardActionArea>
                  <IconButton
                    onClick={() => remove.mutate(p.id!)}
                    disabled={remove.isPending}
                    sx={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      bgcolor: "rgba(255,255,255,.9)",
                      "&:hover": { bgcolor: "#fff" },
                    }}
                  >
                    <FavoriteIcon color="error" fontSize="small" />
                  </IconButton>
                </Box>
                <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {p.shopName}
                  </Typography>
                  <Typography fontWeight={600} noWrap title={p.name ?? undefined}>
                    {p.name}
                  </Typography>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 0.5 }}>
                    <Typography fontWeight={800} color="primary.main">
                      {money(p.price)}
                    </Typography>
                    <Rating value={Number(p.ratingAvg ?? 0)} precision={0.5} size="small" readOnly />
                  </Stack>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<ShoppingCartIcon />}
                    onClick={() => addToCart(p.id!)}
                    disabled={add.isPending}
                    sx={{ mt: 1.5 }}
                  >
                    Add to cart
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        message={toast}
      />
    </Container>
  );
}
