import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return ['www.atalayagovcol.tech','atalaya-govcol.vercel.app'].map(host => ({source:'/:path*',has:[{type:'host' as const,value:host}],destination:'https://atalayagovcol.tech/:path*',permanent:true}));
  },
  async headers() {
    return [...['/api/:path*','/bandeja','/proceso/:path*','/agenda','/registrar','/terminos','/cartera','/crear-cuenta','/despacho/:path*'].map(source => ({source,headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]})), { source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "X-Frame-Options", value: "DENY" },
    ] }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
