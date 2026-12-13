import type { Metadata } from "next";

export const SITE_URL = "https://atalayagovcol.tech";
// Solo páginas públicas informativas.
export const INDEXABLE_ROUTES = ["/", "/como-funciona", "/fuentes", "/transparencia", "/seguridad", "/estado-fuentes"] as const;
export type PublicRoute = (typeof INDEXABLE_ROUTES)[number];
export const NO_INDEX = { index: false, follow: false } as const;

const pages = {
  "/seguridad": {indexable:true,title:"Seguridad y protección de datos",description:"Controles aplicados y límites del prototipo.",openGraph:{title:"Seguridad",description:"Controles y límites de Atalaya GovCol."}},
  "/estado-fuentes": {indexable:true,title:"Estado de las fuentes",description:"Intentos y consultas exitosas por fuente.",openGraph:{title:"Estado de las fuentes",description:"Frescura y fallos de consulta."}},
  "/": {
    "indexable": true,
    "title": "Atalaya GovCol: seis fuentes judiciales, una sola bandeja",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Atalaya GovCol: seis fuentes judiciales, una sola bandeja",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/como-funciona": {
    "indexable": true,
    "title": "Cómo funciona Atalaya GovCol: del radicado a la bandeja",
    "description": "Atalaya GovCol paso a paso: registro de radicados, consulta solicitada de las fuentes, cotejo de actuaciones repetidas e informe de lo que cambió.",
    "openGraph": {
      "title": "Cómo funciona Atalaya GovCol",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/fuentes": {
    "indexable": true,
    "title": "Las seis fuentes de Atalaya GovCol: aportes y límites",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Las seis fuentes que reúne Atalaya GovCol",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/transparencia": {
    "indexable": false,
    "title": "Transparencia de Atalaya GovCol: datos, fuentes y límites",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Transparencia de Atalaya GovCol",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/bandeja": {
    "indexable": false,
    "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/proceso/[id]": {
    "indexable": false,
    "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/agenda": {
    "indexable": false,
    "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/registrar": {
    "indexable": false,
    "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
    "openGraph": {
      "title": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    }
  },
  "/api/*": {
    "indexable": false,
    "title": "API interna de Atalaya GovCol (no indexable)",
    "description": "Rutas técnicas internas del prototipo Atalaya GovCol. No contienen páginas para lectura pública y no deben indexarse ni citarse.",
    "openGraph": {
      "title": "API interna de Atalaya GovCol",
      "description": "Rutas técnicas internas del prototipo. No contienen páginas para lectura pública y no deben indexarse ni citarse."
    }
  }
} as const;

export function metadataForRoute(path: keyof typeof pages): Metadata {
  const page = pages[path];
  const indexable = INDEXABLE_ROUTES.some((route) => route === path);
  return {
    title: { absolute: page.title },
    description: page.description,
    robots: indexable ? { index: true, follow: true } : NO_INDEX,
    alternates: indexable ? { canonical: `${SITE_URL}${path}` } : { canonical: null },
    openGraph: {
      ...page.openGraph,
      siteName: "Atalaya GovCol",
      locale: "es_CO",
      type: "website",
      ...(indexable ? { url: `${SITE_URL}${path}` } : {}),
    },
    twitter: { card: "summary_large_image", ...page.openGraph,
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}

// El layout deniega por defecto; solo las páginas públicas habilitan indexación.
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: pages["/"].title, template: "%s | Atalaya GovCol" },
  description: pages["/"].description,
  robots: NO_INDEX,
};

const homeGraph: JsonValue = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://atalayagovcol.tech/#sitio",
      "name": "Atalaya GovCol",
      "url": "https://atalayagovcol.tech/",
      "inLanguage": "es-CO",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho."
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": "https://atalayagovcol.tech/#aplicacion",
      "name": "Atalaya GovCol",
      "url": "https://atalayagovcol.tech/",
      "applicationCategory": "GovernmentApplication",
      "operatingSystem": "Cualquiera, con navegador web",
      "inLanguage": "es-CO",
      "creativeWorkStatus": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
      "description": "Consulta pública con fuente, hora de consulta y enlace al original. No reemplaza la notificación del despacho.",
      "featureList": [
        "Registro de radicados de 23 dígitos",
        "Consulta solicitada de las fuentes, sin evadir controles de acceso",
        "Cada novedad con su fuente, la fecha y hora de consulta y un enlace al original",
        "La misma actuación vista en dos fuentes se muestra una sola vez",
        "Aviso aparte cuando una fuente no se pudo consultar"
      ],
      "audience": {
        "@type": "Audience",
        "audienceType": "Abogados y ciudadanos que siguen procesos judiciales en Colombia"
      },
      "isPartOf": {
        "@type": "WebSite",
        "@id": "https://atalayagovcol.tech/#sitio",
        "name": "Atalaya GovCol",
        "url": "https://atalayagovcol.tech/"
      }
    }
  ]
};

export function jsonLdForRoute(path: PublicRoute): JsonValue {
  if (path === "/") return homeGraph;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}${path}#pagina`,
    url: `${SITE_URL}${path}`,
    name: pages[path].title,
    description: pages[path].description,
    inLanguage: "es-CO",
    isPartOf: { "@id": `${SITE_URL}/#sitio` },
  };
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export function serializeJsonLd(value: JsonValue): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
