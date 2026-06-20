"use client";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Grid2";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CloseIcon from "@mui/icons-material/Close";
import {
  useCategories,
  useCreateProduct,
  useUpdateProduct,
  uploadImage,
} from "@/lib/api/merchantHooks";
import type { ProductDto, ProductRequest } from "@/lib/api/types";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  categoryId: z.string().optional(),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be 0 or more"),
  stock: z.coerce.number().int().min(0, "Stock must be 0 or more"),
  currency: z.string().optional(),
  imageUrl: z.string().optional(),
});

type FormValues = z.input<typeof schema>;

export default function ProductFormDialog({
  open,
  onClose,
  product,
}: {
  open: boolean;
  onClose: () => void;
  product?: ProductDto | null;
}) {
  const editing = !!product;
  const { data: categories } = useCategories(open);
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();

  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      categoryId: "",
      description: "",
      price: 0,
      stock: 0,
      currency: "USD",
      imageUrl: "",
    },
  });

  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    reset({
      name: product?.name ?? "",
      categoryId: product?.categoryId ?? "",
      description: "",
      price: Number(product?.price ?? 0),
      stock: Number(product?.stock ?? 0),
      currency: product?.currency ?? "USD",
      imageUrl: product?.imageUrl ?? "",
    });
  }, [open, product, reset]);

  const onFile = async (file?: File | null) => {
    if (!file) return;
    setSubmitError(null);
    setUploading(true);
    try {
      const url = await uploadImage("products", file);
      setValue("imageUrl", url, { shouldDirty: true });
    } catch (e) {
      setSubmitError((e as Error).message ?? "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const body: ProductRequest = {
      name: values.name,
      categoryId: values.categoryId || undefined,
      description: values.description || undefined,
      price: Number(values.price),
      stock: Number(values.stock),
      currency: values.currency || "USD",
      imageUrl: values.imageUrl || undefined,
    };
    try {
      if (editing && product?.id) {
        await updateMut.mutateAsync({ id: product.id, body });
      } else {
        await createMut.mutateAsync(body);
      }
      onClose();
    } catch (e) {
      setSubmitError((e as Error).message ?? "Could not save product");
    }
  });

  const saving = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pr: 6 }}>
        {editing ? "Edit product" : "New product"}
        <IconButton
          onClick={onClose}
          disabled={saving}
          sx={{ position: "absolute", right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {submitError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {submitError}
          </Alert>
        )}
        <Stack spacing={2.5} sx={{ mt: 0.5 }}>
          {/* Image */}
          <Stack direction="row" spacing={2} alignItems="center">
            <Box
              sx={{
                width: 96,
                height: 96,
                borderRadius: 2,
                flexShrink: 0,
                bgcolor: "grey.100",
                backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "grid",
                placeItems: "center",
                border: (t) => `1px dashed ${t.palette.divider}`,
              }}
            >
              {!imageUrl && <PhotoCameraIcon color="disabled" />}
            </Box>
            <Box>
              <Button
                variant="outlined"
                component="label"
                startIcon={uploading ? <CircularProgress size={16} /> : <PhotoCameraIcon />}
                disabled={uploading}
              >
                {imageUrl ? "Change image" : "Upload image"}
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(e) => onFile(e.target.files?.[0])}
                />
              </Button>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                PNG or JPG. Stored in the products bucket.
              </Typography>
            </Box>
          </Stack>

          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Product name"
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />

          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Category" fullWidth>
                <MenuItem value="">
                  <em>Uncategorized</em>
                </MenuItem>
                {(categories ?? []).map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Description" fullWidth multiline minRows={3} />
            )}
          />

          <Grid container spacing={2}>
            <Grid size={6}>
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Price"
                    type="number"
                    fullWidth
                    inputProps={{ step: "0.01", min: 0 }}
                    error={!!errors.price}
                    helperText={errors.price?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="stock"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Stock"
                    type="number"
                    fullWidth
                    inputProps={{ step: "1", min: 0 }}
                    error={!!errors.stock}
                    helperText={errors.stock?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={saving} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={saving || uploading}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {editing ? "Save changes" : "Create product"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
