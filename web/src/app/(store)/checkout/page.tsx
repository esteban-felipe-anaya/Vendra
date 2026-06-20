"use client";
import { useState } from "react";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid2";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Collapse from "@mui/material/Collapse";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import Chip from "@mui/material/Chip";
import AddIcon from "@mui/icons-material/Add";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useAddresses } from "@/lib/api/hooks";
import { useAddressMutations, useCheckoutQuote, usePlaceOrder } from "@/lib/api/storeHooks";
import { money } from "@/lib/format";
import SignInPrompt from "@/components/store/SignInPrompt";
import StripePayment from "@/components/store/StripePayment";
import type { AddressDto, AddressRequest } from "@/lib/api/types";

function AddressForm({ onDone }: { onDone: () => void }) {
  const { create } = useAddressMutations();
  const [f, setF] = useState<AddressRequest>({
    recipient: "",
    line1: "",
    city: "",
  });
  const set = (k: keyof AddressRequest, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create.mutateAsync(f);
    onDone();
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: "grid", gap: 2, mt: 2 }}>
      <Grid container spacing={2}>
        <Grid size={6}>
          <TextField label="Recipient" required fullWidth size="small" value={f.recipient} onChange={(e) => set("recipient", e.target.value)} />
        </Grid>
        <Grid size={6}>
          <TextField label="Phone" fullWidth size="small" value={f.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
        </Grid>
        <Grid size={12}>
          <TextField label="Address line 1" required fullWidth size="small" value={f.line1} onChange={(e) => set("line1", e.target.value)} />
        </Grid>
        <Grid size={12}>
          <TextField label="Address line 2" fullWidth size="small" value={f.line2 ?? ""} onChange={(e) => set("line2", e.target.value)} />
        </Grid>
        <Grid size={6}>
          <TextField label="City" required fullWidth size="small" value={f.city} onChange={(e) => set("city", e.target.value)} />
        </Grid>
        <Grid size={6}>
          <TextField label="Region" fullWidth size="small" value={f.region ?? ""} onChange={(e) => set("region", e.target.value)} />
        </Grid>
        <Grid size={6}>
          <TextField label="Postal code" fullWidth size="small" value={f.postalCode ?? ""} onChange={(e) => set("postalCode", e.target.value)} />
        </Grid>
        <Grid size={6}>
          <TextField label="Country" fullWidth size="small" value={f.country ?? ""} onChange={(e) => set("country", e.target.value)} />
        </Grid>
      </Grid>
      {create.isError && (
        <Alert severity="error">
          {create.error instanceof Error ? create.error.message : "Could not save address."}
        </Alert>
      )}
      <Stack direction="row" spacing={1}>
        <Button type="submit" variant="contained" disabled={create.isPending}>
          Save address
        </Button>
        <Button onClick={onDone}>Cancel</Button>
      </Stack>
    </Box>
  );
}

function fmtAddr(a: AddressDto) {
  return [a.line1, a.line2, a.city, a.region, a.postalCode].filter(Boolean).join(", ");
}

export default function CheckoutPage() {
  const { session, loading } = useAuth();
  const addressesQ = useAddresses();
  const [addressId, setAddressId] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | undefined>();

  const quoteQ = useCheckoutQuote(appliedPromo, !!session);
  const place = usePlaceOrder();
  const [placed, setPlaced] = useState<{ orderId?: string; clientSecret?: string } | null>(null);

  if (loading) return null;
  if (!session) {
    return (
      <Container maxWidth="lg">
        <SignInPrompt title="Checkout" subtitle="Sign in to complete your order." />
      </Container>
    );
  }

  const addresses = addressesQ.data ?? [];
  const quote = quoteQ.data;

  const placeOrder = async () => {
    if (!addressId) return;
    const res = await place.mutateAsync({ addressId, promoCode: appliedPromo });
    setPlaced({ orderId: res.orderId, clientSecret: res.clientSecret });
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Checkout
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          {/* Address */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Delivery address
            </Typography>
            {addressesQ.isLoading ? (
              <Skeleton height={80} />
            ) : (
              <RadioGroup value={addressId} onChange={(e) => setAddressId(e.target.value)}>
                {addresses.map((a) => (
                  <Paper
                    key={a.id}
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      mb: 1,
                      borderRadius: 2,
                      borderColor: addressId === a.id ? "primary.main" : "divider",
                    }}
                  >
                    <FormControlLabel
                      value={a.id}
                      control={<Radio />}
                      sx={{ alignItems: "flex-start", m: 0 }}
                      label={
                        <Box sx={{ py: 0.5 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography fontWeight={700}>{a.recipient}</Typography>
                            {a.label && <Chip size="small" label={a.label} />}
                            {a.isDefault && <Chip size="small" color="primary" label="Default" />}
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {fmtAddr(a)}
                          </Typography>
                          {a.phone && (
                            <Typography variant="caption" color="text.secondary">
                              {a.phone}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </Paper>
                ))}
              </RadioGroup>
            )}

            {!showForm ? (
              <Button startIcon={<AddIcon />} onClick={() => setShowForm(true)} sx={{ mt: 1 }}>
                Add new address
              </Button>
            ) : (
              <Collapse in={showForm}>
                <AddressForm onDone={() => setShowForm(false)} />
              </Collapse>
            )}
          </Paper>

          {/* Promo */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Promo code
            </Typography>
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                placeholder="Enter code"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                fullWidth
              />
              <Button
                variant="outlined"
                onClick={() => setAppliedPromo(promoInput.trim() || undefined)}
                disabled={!promoInput.trim()}
              >
                Apply
              </Button>
            </Stack>
            {appliedPromo && !quoteQ.isFetching && (
              <Box sx={{ mt: 1 }}>
                {quote && (quote.discount ?? 0) > 0 ? (
                  <Alert severity="success" sx={{ py: 0 }}>
                    Code <b>{appliedPromo}</b> applied — you saved {money(quote.discount)}.
                  </Alert>
                ) : (
                  <Alert severity="warning" sx={{ py: 0 }}>
                    Code <b>{appliedPromo}</b> didn&apos;t change your total.
                  </Alert>
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Summary + payment */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, position: { md: "sticky" }, top: 88 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Order summary
            </Typography>

            {quoteQ.isLoading ? (
              <Skeleton height={160} />
            ) : quoteQ.isError ? (
              <Alert severity="error">
                {quoteQ.error instanceof Error ? quoteQ.error.message : "Could not load quote."}
              </Alert>
            ) : (
              <>
                {(quote?.perShop ?? []).length > 0 && (
                  <Stack spacing={0.5} sx={{ mb: 1 }}>
                    {quote!.perShop!.map((s) => (
                      <Stack key={s.shopId} direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 180 }}>
                          {s.shopName}
                        </Typography>
                        <Typography variant="body2">{money(s.subtotal)}</Typography>
                      </Stack>
                    ))}
                    <Divider sx={{ my: 1 }} />
                  </Stack>
                )}
                <Stack spacing={1}>
                  <Row label="Subtotal" value={money(quote?.itemsSubtotal)} />
                  <Row label="Delivery" value={money(quote?.deliveryFee)} />
                  <Row label="Tax" value={money(quote?.tax)} />
                  {(quote?.discount ?? 0) > 0 && (
                    <Row label="Discount" value={`- ${money(quote?.discount)}`} highlight />
                  )}
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6" fontWeight={800}>
                    Total
                  </Typography>
                  <Typography variant="h6" fontWeight={800} color="primary.main">
                    {money(quote?.total)}
                  </Typography>
                </Stack>
              </>
            )}

            <Box sx={{ mt: 3 }}>
              {!placed ? (
                <>
                  {place.isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {place.error instanceof Error ? place.error.message : "Could not place order."}
                    </Alert>
                  )}
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={placeOrder}
                    disabled={!addressId || place.isPending}
                  >
                    {place.isPending ? "Placing order…" : "Place order"}
                  </Button>
                  {!addressId && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                      Select a delivery address to continue.
                    </Typography>
                  )}
                </>
              ) : (
                <Stack spacing={2}>
                  <Typography fontWeight={700}>Payment</Typography>
                  <StripePayment clientSecret={placed.clientSecret} orderId={placed.orderId} />
                  {placed.orderId && (
                    <Button component={Link} href={`/orders/${placed.orderId}`} size="small">
                      View order
                    </Button>
                  )}
                </Stack>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Stack direction="row" justifyContent="space-between">
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={600} color={highlight ? "success.main" : "text.primary"}>
        {value}
      </Typography>
    </Stack>
  );
}
