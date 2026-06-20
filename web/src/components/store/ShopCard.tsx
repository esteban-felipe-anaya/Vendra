"use client";
import Link from "next/link";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import { motion } from "framer-motion";
import { alpha } from "@mui/material/styles";
import { tokens } from "@/theme/tokens";
import type { ShopDto } from "@/lib/api/types";

export default function ShopCard({ shop }: { shop: ShopDto }) {
  return (
    <Card component={motion.div} whileHover={{ y: -4 }} sx={{ height: "100%" }}>
      <CardActionArea component={Link} href={`/shops/${shop.slug}`} sx={{ height: "100%" }}>
        <Box
          sx={{
            position: "relative",
            height: 110,
            backgroundImage: shop.bannerUrl
              ? `url(${shop.bannerUrl})`
              : `linear-gradient(135deg, ${tokens.brand.primary}, ${tokens.brand.primaryLight})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <Box sx={{ px: 2, pb: 2, pt: 0, position: "relative" }}>
          <Avatar
            src={shop.logoUrl ?? undefined}
            sx={{
              width: 56,
              height: 56,
              mt: "-28px",
              mb: 1,
              border: "3px solid #fff",
              bgcolor: "primary.main",
              fontWeight: 700,
            }}
          >
            {(shop.name ?? "S")[0]?.toUpperCase()}
          </Avatar>
          <Typography fontWeight={700} noWrap title={shop.name ?? undefined}>
            {shop.name}
          </Typography>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 0.5 }}>
            <Rating value={Number(shop.ratingAvg ?? 0)} precision={0.5} size="small" readOnly />
            <Typography variant="caption" color="text.secondary">
              ({shop.ratingCount ?? 0})
            </Typography>
          </Stack>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: 40,
            }}
          >
            {shop.description}
          </Typography>
        </Box>
      </CardActionArea>
      <Box sx={{ display: "none", bgcolor: alpha(tokens.brand.primary, 0.04) }} />
    </Card>
  );
}
