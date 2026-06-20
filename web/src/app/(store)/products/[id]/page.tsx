"use client";
import { use, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid2";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import Skeleton from "@mui/material/Skeleton";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { alpha } from "@mui/material/styles";
import { useProduct } from "@/lib/api/hooks";
import { useCartMutations } from "@/lib/api/hooks";
import { useCreateReview } from "@/lib/api/storeHooks";
import { useAuth } from "@/lib/auth/AuthProvider";
import { money, dateShort } from "@/lib/format";
import AuthDialog from "@/components/store/AuthDialog";
import { EmptyState } from "@/components/ui";
import type { VariantDto } from "@/lib/api/types";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { session, role } = useAuth();
  const detail = useProduct(id);
  const { add } = useCartMutations();
  const createReview = useCreateReview();

  const [activeImg, setActiveImg] = useState(0);
  const [variant, setVariant] = useState<VariantDto | null>(null);
  const [qty, setQty] = useState(1);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [rating, setRating] = useState<number | null>(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const product = detail.data?.product;
  const images = useMemo(() => {
    const imgs = detail.data?.images ?? [];
    const primary = product?.imageUrl;
    const all = primary ? [primary, ...imgs.filter((i) => i !== primary)] : imgs;
    return all.length ? all : primary ? [primary] : [];
  }, [detail.data, product]);

  const variants = detail.data?.variants ?? [];
  const reviews = detail.data?.reviews ?? [];
  const price = variant?.price ?? product?.price;

  if (detail.isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton variant="rounded" sx={{ aspectRatio: "1/1", borderRadius: 3 }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton width="70%" height={48} />
            <Skeleton width="40%" height={40} />
            <Skeleton width="100%" height={120} sx={{ mt: 2 }} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (detail.isError || !product) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <EmptyState
          title="Product not found"
          subtitle={detail.error instanceof Error ? detail.error.message : "It may have been removed."}
          action={
            <Button component={Link} href="/products" variant="contained">
              Back to products
            </Button>
          }
        />
      </Container>
    );
  }

  const onAdd = async () => {
    if (!session) {
      setAuthOpen(true);
      return;
    }
    try {
      await add.mutateAsync({ productId: product.id!, variantId: variant?.id, quantity: qty });
      setToast("Added to cart");
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Could not add to cart");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createReview.mutateAsync({
        productId: product.id!,
        rating: rating ?? 5,
        title: title || undefined,
        body: body || undefined,
      });
      setTitle("");
      setBody("");
      setRating(5);
      setToast("Review submitted");
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Could not submit review");
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Grid container spacing={{ xs: 3, md: 5 }}>
        {/* Gallery */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            component={motion.div}
            key={activeImg}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            sx={{
              aspectRatio: "1 / 1",
              borderRadius: 4,
              backgroundImage: images[activeImg] ? `url(${images[activeImg]})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
              bgcolor: "grey.100",
            }}
          />
          {images.length > 1 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1.5, overflowX: "auto" }}>
              {images.map((img, i) => (
                <Box
                  key={i}
                  onClick={() => setActiveImg(i)}
                  sx={{
                    width: 72,
                    height: 72,
                    flexShrink: 0,
                    borderRadius: 2,
                    cursor: "pointer",
                    backgroundImage: `url(${img})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    outline: (t) =>
                      i === activeImg ? `2px solid ${t.palette.primary.main}` : "2px solid transparent",
                  }}
                />
              ))}
            </Stack>
          )}
        </Grid>

        {/* Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Button
            component={Link}
            href={`/products?shop=${product.shopId}`}
            startIcon={<StorefrontIcon />}
            size="small"
            sx={{ mb: 1 }}
          >
            {product.shopName}
          </Button>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            {product.name}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
            <Rating value={Number(product.ratingAvg ?? 0)} precision={0.5} readOnly />
            <Typography variant="body2" color="text.secondary">
              {Number(product.ratingAvg ?? 0).toFixed(1)} · {product.ratingCount ?? 0} reviews ·{" "}
              {product.soldCount ?? 0} sold
            </Typography>
          </Stack>
          <Typography variant="h4" color="primary.main" fontWeight={900} gutterBottom>
            {money(price)}
          </Typography>

          {detail.data?.description && (
            <Typography color="text.secondary" sx={{ my: 2, whiteSpace: "pre-line" }}>
              {detail.data.description}
            </Typography>
          )}

          {variants.length > 0 && (
            <Box sx={{ my: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Options
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {variants.map((v) => (
                  <Chip
                    key={v.id}
                    label={`${v.name}${v.price != null ? ` · ${money(v.price)}` : ""}`}
                    clickable
                    disabled={(v.stock ?? 0) <= 0}
                    color={variant?.id === v.id ? "primary" : "default"}
                    variant={variant?.id === v.id ? "filled" : "outlined"}
                    onClick={() => setVariant(variant?.id === v.id ? null : v)}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <Stack direction="row" spacing={2} alignItems="center" sx={{ my: 3 }}>
            <Stack
              direction="row"
              alignItems="center"
              sx={{ border: 1, borderColor: "divider", borderRadius: 999 }}
            >
              <IconButton onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}>
                <RemoveIcon fontSize="small" />
              </IconButton>
              <Typography sx={{ minWidth: 28, textAlign: "center", fontWeight: 700 }}>{qty}</Typography>
              <IconButton onClick={() => setQty((q) => q + 1)}>
                <AddIcon fontSize="small" />
              </IconButton>
            </Stack>
            <Button
              variant="contained"
              size="large"
              startIcon={<ShoppingCartIcon />}
              onClick={onAdd}
              disabled={add.isPending || (product.stock ?? 0) <= 0}
              sx={{ flex: 1 }}
            >
              {(product.stock ?? 0) <= 0 ? "Out of stock" : add.isPending ? "Adding…" : "Add to cart"}
            </Button>
          </Stack>
          {!session && (
            <Typography variant="caption" color="text.secondary">
              You&apos;ll be asked to sign in to add items.
            </Typography>
          )}
        </Grid>
      </Grid>

      <Divider sx={{ my: { xs: 4, md: 6 } }} />

      {/* Reviews */}
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Reviews ({reviews.length})
      </Typography>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 7 }}>
          {reviews.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 4 }}>
              No reviews yet. Be the first to review this product.
            </Typography>
          ) : (
            <Stack spacing={2} divider={<Divider flexItem />}>
              {reviews.map((r) => (
                <Box key={r.id}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5 }}>
                    <Avatar src={r.userAvatar ?? undefined} sx={{ width: 36, height: 36 }}>
                      {(r.userName ?? "U")[0]?.toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={700} variant="body2">
                        {r.userName ?? "Customer"}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Rating value={r.rating ?? 0} size="small" readOnly />
                        <Typography variant="caption" color="text.secondary">
                          {dateShort(r.createdAt)}
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>
                  {r.title && <Typography fontWeight={600}>{r.title}</Typography>}
                  {r.body && <Typography color="text.secondary">{r.body}</Typography>}
                </Box>
              ))}
            </Stack>
          )}
        </Grid>

        {/* Write a review */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: (t) => alpha(t.palette.primary.main, 0.04),
            }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Write a review
            </Typography>
            {session && role === "customer" ? (
              <Box component="form" onSubmit={submitReview} sx={{ display: "grid", gap: 2 }}>
                <Box>
                  <Typography variant="body2" gutterBottom>
                    Your rating
                  </Typography>
                  <Rating value={rating} onChange={(_, v) => setRating(v)} size="large" />
                </Box>
                <TextField
                  label="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  size="small"
                />
                <TextField
                  label="Your review"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  multiline
                  minRows={3}
                />
                {createReview.isError && (
                  <Alert severity="error">
                    {createReview.error instanceof Error
                      ? createReview.error.message
                      : "Could not submit. You can only review products you've received."}
                  </Alert>
                )}
                <Button type="submit" variant="contained" disabled={createReview.isPending}>
                  {createReview.isPending ? "Submitting…" : "Submit review"}
                </Button>
              </Box>
            ) : (
              <Stack spacing={2} alignItems="flex-start">
                <Typography color="text.secondary" variant="body2">
                  Sign in as a customer to share your experience.
                </Typography>
                {!session && (
                  <Button variant="contained" onClick={() => setAuthOpen(true)}>
                    Sign in
                  </Button>
                )}
              </Stack>
            )}
          </Box>
        </Grid>
      </Grid>

      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        message={toast}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </Container>
  );
}
