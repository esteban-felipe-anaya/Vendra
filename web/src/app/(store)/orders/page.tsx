"use client";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import AvatarGroup from "@mui/material/AvatarGroup";
import Avatar from "@mui/material/Avatar";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useMyOrders } from "@/lib/api/hooks";
import { money, dateFmt } from "@/lib/format";
import { StatusChip, EmptyState } from "@/components/ui";
import SignInPrompt from "@/components/store/SignInPrompt";

export default function OrdersPage() {
  const { session, loading } = useAuth();
  const ordersQ = useMyOrders();

  if (loading) return null;
  if (!session) {
    return (
      <Container maxWidth="lg">
        <SignInPrompt title="Your orders" subtitle="Sign in to see your order history." />
      </Container>
    );
  }

  const orders = ordersQ.data ?? [];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        My orders
      </Typography>

      {ordersQ.isError ? (
        <Alert severity="error">
          {ordersQ.error instanceof Error ? ordersQ.error.message : "Failed to load orders."}
        </Alert>
      ) : ordersQ.isLoading ? (
        <Stack spacing={2}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={120} sx={{ borderRadius: 3 }} />
          ))}
        </Stack>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ReceiptLongIcon fontSize="inherit" />}
          title="No orders yet"
          subtitle="When you place an order, it will appear here."
          action={
            <Button component={Link} href="/products" variant="contained">
              Start shopping
            </Button>
          }
        />
      ) : (
        <Stack spacing={2}>
          {orders.map((o) => {
            const allItems = (o.subOrders ?? []).flatMap((s) => s.items ?? []);
            return (
              <Paper
                key={o.id}
                variant="outlined"
                component={Link}
                href={`/orders/${o.id}`}
                sx={{
                  p: { xs: 2, md: 3 },
                  borderRadius: 3,
                  textDecoration: "none",
                  display: "block",
                  transition: "border-color .2s",
                  "&:hover": { borderColor: "primary.main" },
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  spacing={1}
                  alignItems={{ sm: "center" }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Order #{o.id?.slice(0, 8)} · {dateFmt(o.createdAt)}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                      <StatusChip status={o.status ?? "placed"} />
                      <Typography variant="body2" color="text.secondary">
                        {o.subOrders?.length ?? 0} shop{(o.subOrders?.length ?? 0) === 1 ? "" : "s"}
                      </Typography>
                    </Stack>
                  </Box>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <AvatarGroup max={4} sx={{ "& .MuiAvatar-root": { width: 40, height: 40 } }}>
                      {allItems.map((it) => (
                        <Avatar key={it.id} variant="rounded" src={it.imageUrl ?? undefined} />
                      ))}
                    </AvatarGroup>
                    <Box sx={{ textAlign: "right" }}>
                      <Typography variant="caption" color="text.secondary">
                        Total
                      </Typography>
                      <Typography fontWeight={800}>{money(o.total)}</Typography>
                    </Box>
                  </Stack>
                </Stack>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="body2" color="text.secondary">
                  {(o.subOrders ?? []).map((s) => s.shopName).filter(Boolean).join(" · ")}
                </Typography>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Container>
  );
}
