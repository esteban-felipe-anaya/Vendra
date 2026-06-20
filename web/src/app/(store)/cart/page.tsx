"use client";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid2";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Avatar from "@mui/material/Avatar";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import StorefrontIcon from "@mui/icons-material/Storefront";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useCart, useCartMutations } from "@/lib/api/hooks";
import { money } from "@/lib/format";
import { EmptyState } from "@/components/ui";
import SignInPrompt from "@/components/store/SignInPrompt";
import type { CartItemDto } from "@/lib/api/types";

function CartRow({ item }: { item: CartItemDto }) {
  const { update, remove } = useCartMutations();
  const qty = item.quantity ?? 1;
  return (
    <Stack direction="row" spacing={2} alignItems="center" sx={{ py: 2 }}>
      <Avatar
        variant="rounded"
        src={item.imageUrl ?? undefined}
        sx={{ width: 64, height: 64, bgcolor: "grey.100" }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component={Link}
          href={`/products/${item.productId}`}
          fontWeight={600}
          noWrap
          sx={{ display: "block", color: "text.primary", textDecoration: "none" }}
        >
          {item.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {money(item.unitPrice)} each
        </Typography>
      </Box>
      <Stack
        direction="row"
        alignItems="center"
        sx={{ border: 1, borderColor: "divider", borderRadius: 999 }}
      >
        <IconButton
          size="small"
          onClick={() => update.mutate({ itemId: item.id!, quantity: qty - 1 })}
          disabled={qty <= 1 || update.isPending}
        >
          <RemoveIcon fontSize="small" />
        </IconButton>
        <Typography sx={{ minWidth: 24, textAlign: "center", fontWeight: 700 }}>{qty}</Typography>
        <IconButton
          size="small"
          onClick={() => update.mutate({ itemId: item.id!, quantity: qty + 1 })}
          disabled={
            update.isPending ||
            (item.stockAvailable != null && qty >= item.stockAvailable)
          }
        >
          <AddIcon fontSize="small" />
        </IconButton>
      </Stack>
      <Typography fontWeight={800} sx={{ minWidth: 80, textAlign: "right" }}>
        {money(item.lineTotal)}
      </Typography>
      <IconButton
        color="error"
        onClick={() => remove.mutate(item.id!)}
        disabled={remove.isPending}
      >
        <DeleteOutlineIcon />
      </IconButton>
    </Stack>
  );
}

export default function CartPage() {
  const { session, loading } = useAuth();
  const cartQ = useCart(!!session);
  const cart = cartQ.data;

  if (loading) return null;
  if (!session) {
    return (
      <Container maxWidth="lg">
        <SignInPrompt title="Your cart awaits" subtitle="Sign in to view items in your cart." />
      </Container>
    );
  }

  const shops = cart?.shops ?? [];
  const isEmpty = !cartQ.isLoading && shops.length === 0;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Your cart
      </Typography>

      {cartQ.isError ? (
        <Alert severity="error">
          {cartQ.error instanceof Error ? cartQ.error.message : "Failed to load your cart."}
        </Alert>
      ) : cartQ.isLoading ? (
        <Skeleton variant="rounded" height={300} sx={{ borderRadius: 3 }} />
      ) : isEmpty ? (
        <EmptyState
          icon={<ShoppingCartIcon fontSize="inherit" />}
          title="Your cart is empty"
          subtitle="Browse the marketplace and add something you love."
          action={
            <Button component={Link} href="/products" variant="contained">
              Start shopping
            </Button>
          }
        />
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={2}>
              {shops.map((group) => (
                <Paper key={group.shopId} variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <StorefrontIcon fontSize="small" color="primary" />
                    <Typography fontWeight={700}>{group.shopName}</Typography>
                  </Stack>
                  <Divider />
                  <Stack divider={<Divider />}>
                    {(group.items ?? []).map((item) => (
                      <CartRow key={item.id} item={item} />
                    ))}
                  </Stack>
                  <Divider />
                  <Stack direction="row" justifyContent="flex-end" sx={{ pt: 1.5 }}>
                    <Typography color="text.secondary">
                      Shop subtotal:&nbsp;
                      <Box component="span" fontWeight={800} color="text.primary">
                        {money(group.subtotal)}
                      </Box>
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Paper
              variant="outlined"
              sx={{ p: 3, borderRadius: 3, position: { md: "sticky" }, top: 88 }}
            >
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Order summary
              </Typography>
              <Stack spacing={1.5} sx={{ my: 2 }}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">
                    Items ({cart?.itemCount ?? 0})
                  </Typography>
                  <Typography fontWeight={600}>{money(cart?.itemsSubtotal)}</Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  + delivery &amp; tax calculated at checkout
                </Typography>
              </Stack>
              <Divider sx={{ mb: 2 }} />
              <Button
                component={Link}
                href="/checkout"
                variant="contained"
                size="large"
                fullWidth
              >
                Proceed to checkout
              </Button>
              <Button component={Link} href="/products" fullWidth sx={{ mt: 1 }}>
                Continue shopping
              </Button>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
