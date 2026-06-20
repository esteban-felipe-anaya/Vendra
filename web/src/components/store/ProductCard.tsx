"use client";
import Link from "next/link";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import { motion } from "framer-motion";
import type { ProductDto } from "@/lib/api/types";
import { money } from "@/lib/format";

export default function ProductCard({ product }: { product: ProductDto }) {
  return (
    <Card component={motion.div} whileHover={{ y: -4 }} sx={{ height: "100%" }}>
      <CardActionArea component={Link} href={`/products/${product.id}`} sx={{ height: "100%" }}>
        <Box
          sx={{
            position: "relative",
            aspectRatio: "1 / 1",
            backgroundImage: `url(${product.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            bgcolor: "grey.100",
          }}
        />
        <CardContent>
          <Typography variant="caption" color="text.secondary" noWrap>
            {product.shopName}
          </Typography>
          <Typography fontWeight={600} noWrap title={product.name ?? undefined}>
            {product.name}
          </Typography>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 0.5 }}>
            <Typography fontWeight={800} color="primary.main">
              {money(product.price)}
            </Typography>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Rating value={Number(product.ratingAvg ?? 0)} precision={0.5} size="small" readOnly />
              <Typography variant="caption" color="text.secondary">
                ({product.ratingCount})
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
