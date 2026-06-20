/** @type {import('next').NextConfig} */
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost").host;
  } catch {
    return "localhost";
  }
})();

const nextConfig = {
  reactStrictMode: true,
  modularizeImports: {
    "@mui/icons-material": { transform: "@mui/icons-material/{{member}}" },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: supabaseHost },
    ],
  },
};

export default nextConfig;
