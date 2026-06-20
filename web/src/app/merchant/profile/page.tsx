"use client";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { useAuth } from "@/lib/auth/AuthProvider";
import {
  useMyShop,
  useUpdateShop,
  useOnboardingStatus,
  useCreateOnboardingLink,
  uploadImage,
} from "@/lib/api/merchantHooks";
import ErrorState from "@/components/merchant/ErrorState";

const schema = z.object({
  name: z.string().min(1, "Shop name is required"),
  description: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function MerchantProfilePage() {
  const { role } = useAuth();
  const isShop = role === "shop";
  const shopQuery = useMyShop(isShop);
  const updateMut = useUpdateShop();
  const statusQuery = useOnboardingStatus(isShop);
  const linkMut = useCreateOnboardingLink();

  const [logoUrl, setLogoUrl] = useState<string>("");
  const [bannerUrl, setBannerUrl] = useState<string>("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "" },
  });

  const shop = shopQuery.data;

  useEffect(() => {
    if (!shop) return;
    reset({ name: shop.name ?? "", description: shop.description ?? "" });
    setLogoUrl(shop.logoUrl ?? "");
    setBannerUrl(shop.bannerUrl ?? "");
  }, [shop, reset]);

  const onUpload = async (
    file: File | undefined | null,
    kind: "logo" | "banner",
  ) => {
    if (!file) return;
    setFormError(null);
    const setBusy = kind === "logo" ? setUploadingLogo : setUploadingBanner;
    setBusy(true);
    try {
      const url = await uploadImage("shops", file);
      if (kind === "logo") setLogoUrl(url);
      else setBannerUrl(url);
    } catch (e) {
      setFormError((e as Error).message ?? "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSaved(false);
    try {
      await updateMut.mutateAsync({
        name: values.name,
        description: values.description || undefined,
        logoUrl: logoUrl || undefined,
        bannerUrl: bannerUrl || undefined,
      });
      setSaved(true);
    } catch (e) {
      setFormError((e as Error).message ?? "Could not save shop");
    }
  });

  const connectPayouts = async () => {
    try {
      const res = await linkMut.mutateAsync();
      if (res?.url) window.location.href = res.url;
    } catch {
      /* surfaced via linkMut.isError below */
    }
  };

  if (shopQuery.isError) {
    return <ErrorState error={shopQuery.error} onRetry={() => shopQuery.refetch()} />;
  }

  const payoutsEnabled = statusQuery.data?.payoutsEnabled === true;

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Shop profile
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage how your shop appears and how you get paid.
      </Typography>

      <Grid container spacing={3}>
        {/* Profile form */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              {shopQuery.isLoading ? (
                <Stack spacing={2}>
                  <Skeleton variant="rounded" height={140} />
                  <Skeleton variant="rounded" height={56} />
                  <Skeleton variant="rounded" height={96} />
                </Stack>
              ) : (
                <Stack spacing={2.5} component="form" onSubmit={onSubmit}>
                  {saved && <Alert severity="success">Shop profile saved.</Alert>}
                  {formError && <Alert severity="error">{formError}</Alert>}

                  {/* Banner */}
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Banner
                    </Typography>
                    <Box
                      sx={{
                        height: 130,
                        borderRadius: 2,
                        bgcolor: "grey.100",
                        backgroundImage: bannerUrl ? `url(${bannerUrl})` : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        position: "relative",
                        border: (t) => `1px dashed ${t.palette.divider}`,
                      }}
                    >
                      <Button
                        component="label"
                        size="small"
                        variant="contained"
                        startIcon={
                          uploadingBanner ? <CircularProgress size={14} color="inherit" /> : <PhotoCameraIcon />
                        }
                        disabled={uploadingBanner}
                        sx={{ position: "absolute", bottom: 8, right: 8 }}
                      >
                        Change banner
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={(e) => onUpload(e.target.files?.[0], "banner")}
                        />
                      </Button>
                    </Box>
                  </Box>

                  {/* Logo */}
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                      src={logoUrl || undefined}
                      variant="rounded"
                      sx={{ width: 72, height: 72, bgcolor: "primary.main", fontSize: 28, fontWeight: 700 }}
                    >
                      {(shop?.name ?? "S")[0]?.toUpperCase()}
                    </Avatar>
                    <Button
                      component="label"
                      variant="outlined"
                      startIcon={
                        uploadingLogo ? <CircularProgress size={14} /> : <PhotoCameraIcon />
                      }
                      disabled={uploadingLogo}
                    >
                      {logoUrl ? "Change logo" : "Upload logo"}
                      <input
                        hidden
                        type="file"
                        accept="image/*"
                        onChange={(e) => onUpload(e.target.files?.[0], "logo")}
                      />
                    </Button>
                  </Stack>

                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Shop name"
                        fullWidth
                        error={!!errors.name}
                        helperText={errors.name?.message}
                      />
                    )}
                  />
                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="Description" fullWidth multiline minRows={4} />
                    )}
                  />

                  <Box>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={updateMut.isPending || uploadingLogo || uploadingBanner}
                      startIcon={
                        updateMut.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
                      }
                    >
                      Save changes
                    </Button>
                  </Box>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Stripe Connect onboarding */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                <Avatar variant="rounded" sx={{ bgcolor: "primary.main" }}>
                  <AccountBalanceIcon />
                </Avatar>
                <Box>
                  <Typography fontWeight={700}>Payouts</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Powered by Stripe Connect
                  </Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              {statusQuery.isLoading ? (
                <Skeleton variant="rounded" height={32} sx={{ mb: 2 }} />
              ) : (
                <Box sx={{ mb: 2 }}>
                  {payoutsEnabled ? (
                    <Chip
                      icon={<CheckCircleIcon />}
                      color="success"
                      label="Payouts enabled"
                      variant="outlined"
                    />
                  ) : (
                    <Chip
                      icon={<ErrorOutlineIcon />}
                      color="warning"
                      label="Payouts not set up"
                      variant="outlined"
                    />
                  )}
                </Box>
              )}

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {payoutsEnabled
                  ? "You’re all set to receive payouts. Use the button below to update your banking details."
                  : "Connect a Stripe account to start receiving payouts for your delivered orders."}
              </Typography>

              {linkMut.isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {(linkMut.error as Error)?.message ?? "Could not start onboarding."}
                </Alert>
              )}

              <Button
                fullWidth
                variant={payoutsEnabled ? "outlined" : "contained"}
                onClick={connectPayouts}
                disabled={linkMut.isPending}
                startIcon={
                  linkMut.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
                }
              >
                {payoutsEnabled ? "Update payout details" : "Connect payouts"}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
