"use client";
import { useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";

const pubKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = pubKey ? loadStripe(pubKey) : null;

function PaymentForm({ orderId }: { orderId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setErr(null);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/orders/${orderId}` },
    });
    // If confirmation requires no redirect, error will be set on failure only.
    if (error) {
      setErr(error.message ?? "Payment failed. Please try again.");
      setBusy(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: "grid", gap: 2 }}>
      <PaymentElement />
      {err && <Alert severity="error">{err}</Alert>}
      <Button type="submit" variant="contained" size="large" disabled={!stripe || busy}>
        {busy ? "Processing…" : "Pay now"}
      </Button>
    </Box>
  );
}

/**
 * Reusable Stripe payment block. Mounts the PaymentElement for a given clientSecret and confirms
 * payment, redirecting to the order tracking page. Shows a clear message if Stripe is not
 * configured or no client secret is available.
 */
export default function StripePayment({
  clientSecret,
  orderId,
}: {
  clientSecret?: string | null;
  orderId?: string | null;
}) {
  const options = useMemo(
    () => (clientSecret ? { clientSecret, appearance: { theme: "stripe" as const } } : undefined),
    [clientSecret],
  );

  if (!pubKey || !stripePromise) {
    return (
      <Alert severity="warning">
        Payments are not configured. Set <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> to enable
        checkout.
      </Alert>
    );
  }
  if (!clientSecret || !orderId || !options) {
    return <Alert severity="info">Preparing payment…</Alert>;
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      <PaymentForm orderId={orderId} />
    </Elements>
  );
}
