import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function StoreFooter() {
  return (
    <Box component="footer" sx={{ mt: 8, py: 5, borderTop: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems="center" spacing={2}>
          <Logo size={26} />
          <Stack direction="row" spacing={3}>
            <Link href="/shops">
              <Typography variant="body2" color="text.secondary">Shops</Typography>
            </Link>
            <Link href="/products">
              <Typography variant="body2" color="text.secondary">Products</Typography>
            </Link>
            <Link href="/orders">
              <Typography variant="body2" color="text.secondary">Orders</Typography>
            </Link>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            © {new Date().getFullYear()} Vendra — a multi-vendor marketplace demo.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
