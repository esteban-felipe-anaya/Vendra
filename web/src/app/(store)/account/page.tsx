"use client";
import { useEffect, useState } from "react";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid2";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import Snackbar from "@mui/material/Snackbar";
import Collapse from "@mui/material/Collapse";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import CircleIcon from "@mui/icons-material/Circle";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useMe, useAddresses } from "@/lib/api/hooks";
import {
  useUpdateProfile,
  useAddressMutations,
  useNotifications,
  useMarkNotificationRead,
} from "@/lib/api/storeHooks";
import { dateFmt } from "@/lib/format";
import { EmptyState } from "@/components/ui";
import SignInPrompt from "@/components/store/SignInPrompt";
import type { AddressDto, AddressRequest } from "@/lib/api/types";

function ProfileSection() {
  const meQ = useMe();
  const update = useUpdateProfile();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (meQ.data) {
      setFullName(meQ.data.fullName ?? "");
      setPhone(meQ.data.phone ?? "");
      setAvatarUrl(meQ.data.avatarUrl ?? "");
    }
  }, [meQ.data]);

  if (meQ.isLoading) return <Skeleton variant="rounded" height={220} sx={{ borderRadius: 3 }} />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await update.mutateAsync({ fullName, phone, avatarUrl });
      setToast("Profile updated");
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Could not update profile");
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, maxWidth: 560 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Avatar src={avatarUrl || undefined} sx={{ width: 72, height: 72, bgcolor: "primary.main" }}>
          {(fullName || "U")[0]?.toUpperCase()}
        </Avatar>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {fullName || "Your profile"}
          </Typography>
          {meQ.data?.role && <Chip size="small" label={meQ.data.role} />}
        </Box>
      </Stack>
      <Box component="form" onSubmit={save} sx={{ display: "grid", gap: 2 }}>
        <TextField label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <TextField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <TextField
          label="Avatar URL"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
        />
        {update.isError && (
          <Alert severity="error">
            {update.error instanceof Error ? update.error.message : "Update failed."}
          </Alert>
        )}
        <Button type="submit" variant="contained" disabled={update.isPending} sx={{ justifySelf: "start" }}>
          {update.isPending ? "Saving…" : "Save changes"}
        </Button>
      </Box>
      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Paper>
  );
}

const emptyAddr: AddressRequest = { recipient: "", line1: "", city: "" };

function AddressBook() {
  const addrQ = useAddresses();
  const { create, update, remove } = useAddressMutations();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<AddressRequest>(emptyAddr);

  const openNew = () => {
    setForm(emptyAddr);
    setEditing("new");
  };
  const openEdit = (a: AddressDto) => {
    setForm({
      label: a.label,
      recipient: a.recipient ?? "",
      phone: a.phone,
      line1: a.line1 ?? "",
      line2: a.line2,
      city: a.city ?? "",
      region: a.region,
      postalCode: a.postalCode,
      country: a.country,
      isDefault: a.isDefault,
    });
    setEditing(a.id ?? null);
  };
  const set = (k: keyof AddressRequest, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing === "new") await create.mutateAsync(form);
    else if (editing) await update.mutateAsync({ id: editing, body: form });
    setEditing(null);
  };

  const list = addrQ.data ?? [];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={700}>
          Saved addresses
        </Typography>
        <Button startIcon={<AddIcon />} onClick={openNew}>
          Add address
        </Button>
      </Stack>

      <Collapse in={editing !== null}>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, mb: 2 }}>
          <Box component="form" onSubmit={submit}>
            <Grid container spacing={2}>
              <Grid size={6}>
                <TextField label="Label" fullWidth size="small" value={form.label ?? ""} onChange={(e) => set("label", e.target.value)} />
              </Grid>
              <Grid size={6}>
                <TextField label="Recipient" required fullWidth size="small" value={form.recipient} onChange={(e) => set("recipient", e.target.value)} />
              </Grid>
              <Grid size={6}>
                <TextField label="Phone" fullWidth size="small" value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
              </Grid>
              <Grid size={6}>
                <TextField label="City" required fullWidth size="small" value={form.city} onChange={(e) => set("city", e.target.value)} />
              </Grid>
              <Grid size={12}>
                <TextField label="Address line 1" required fullWidth size="small" value={form.line1} onChange={(e) => set("line1", e.target.value)} />
              </Grid>
              <Grid size={12}>
                <TextField label="Address line 2" fullWidth size="small" value={form.line2 ?? ""} onChange={(e) => set("line2", e.target.value)} />
              </Grid>
              <Grid size={4}>
                <TextField label="Region" fullWidth size="small" value={form.region ?? ""} onChange={(e) => set("region", e.target.value)} />
              </Grid>
              <Grid size={4}>
                <TextField label="Postal code" fullWidth size="small" value={form.postalCode ?? ""} onChange={(e) => set("postalCode", e.target.value)} />
              </Grid>
              <Grid size={4}>
                <TextField label="Country" fullWidth size="small" value={form.country ?? ""} onChange={(e) => set("country", e.target.value)} />
              </Grid>
            </Grid>
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button type="submit" variant="contained" disabled={create.isPending || update.isPending}>
                Save
              </Button>
              <Button onClick={() => setEditing(null)}>Cancel</Button>
            </Stack>
          </Box>
        </Paper>
      </Collapse>

      {addrQ.isLoading ? (
        <Skeleton variant="rounded" height={120} sx={{ borderRadius: 3 }} />
      ) : list.length === 0 && editing === null ? (
        <EmptyState title="No addresses saved" subtitle="Add a delivery address to speed up checkout." />
      ) : (
        <Stack spacing={1.5}>
          {list.map((a) => (
            <Paper key={a.id} variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography fontWeight={700}>{a.recipient}</Typography>
                    {a.label && <Chip size="small" label={a.label} />}
                    {a.isDefault && <Chip size="small" color="primary" label="Default" />}
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {[a.line1, a.line2, a.city, a.region, a.postalCode, a.country]
                      .filter(Boolean)
                      .join(", ")}
                  </Typography>
                  {a.phone && (
                    <Typography variant="caption" color="text.secondary">
                      {a.phone}
                    </Typography>
                  )}
                </Box>
                <Stack direction="row">
                  <IconButton size="small" onClick={() => openEdit(a)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => remove.mutate(a.id!)}
                    disabled={remove.isPending}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}

function NotificationsSection() {
  const notifQ = useNotifications();
  const markRead = useMarkNotificationRead();
  const list = notifQ.data ?? [];

  if (notifQ.isLoading) return <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />;
  if (list.length === 0) {
    return (
      <EmptyState
        icon={<NotificationsNoneIcon fontSize="inherit" />}
        title="No notifications"
        subtitle="Order updates and announcements will show up here."
      />
    );
  }

  return (
    <Stack spacing={1.5}>
      {list.map((n) => (
        <Paper
          key={n.id}
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: n.isRead ? "transparent" : "action.hover",
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            {!n.isRead && <CircleIcon color="primary" sx={{ fontSize: 10, mt: 0.8 }} />}
            <Box sx={{ flex: 1 }}>
              <Typography fontWeight={700}>{n.title}</Typography>
              {n.body && (
                <Typography variant="body2" color="text.secondary">
                  {n.body}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary">
                {dateFmt(n.createdAt)}
              </Typography>
            </Box>
            {!n.isRead && (
              <Button size="small" onClick={() => markRead.mutate(n.id!)} disabled={markRead.isPending}>
                Mark read
              </Button>
            )}
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}

export default function AccountPage() {
  const { session, loading } = useAuth();
  const [tab, setTab] = useState(0);

  if (loading) return null;
  if (!session) {
    return (
      <Container maxWidth="lg">
        <SignInPrompt title="Your account" subtitle="Sign in to manage your profile." />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Account
      </Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Profile" />
        <Tab label="Addresses" />
        <Tab label="Notifications" />
      </Tabs>
      <Divider sx={{ mb: 3 }} />
      {tab === 0 && <ProfileSection />}
      {tab === 1 && <AddressBook />}
      {tab === 2 && <NotificationsSection />}
    </Container>
  );
}
