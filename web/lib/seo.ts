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
    "description": "Prototipo para el reto de la Rama Judicial que reúne en una sola bandeja las novedades de procesos judiciales de seis fuentes. Usa datos ficticios.",
    "openGraph": {
      "title": "Atalaya GovCol: seis fuentes judiciales, una sola bandeja",
      "description": "Propuesta para el reto de la Rama Judicial: una bandeja única con las novedades de procesos judiciales que hoy están en el correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y el Gestor SIUGJ. Prototipo con datos ficticios."
    }
  },
  "/como-funciona": {
    "indexable": true,
    "title": "Cómo funciona Atalaya GovCol: del radicado a la bandeja",
    "description": "Atalaya GovCol paso a paso: registro de radicados, consulta solicitada de las fuentes, cotejo de actuaciones repetidas e informe de lo que cambió.",
    "openGraph": {
      "title": "Cómo funciona Atalaya GovCol",
      "description": "Usted registra sus radicados una vez. Atalaya consulta las fuentes cuando usted lo solicita, muestra una sola vez la actuación que aparece en dos fuentes y le informa qué cambió, con la fuente, la hora de consulta y el enlace al original. Prototipo con datos ficticios."
    }
  },
  "/fuentes": {
    "indexable": true,
    "title": "Las seis fuentes de Atalaya GovCol: aportes y límites",
    "description": "Qué aporta y qué límite tiene cada fuente: correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ. El estado mostrado es un ejemplo ficticio.",
    "openGraph": {
      "title": "Las seis fuentes que reúne Atalaya GovCol",
      "description": "Qué aporta y qué límite tiene cada fuente: correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ. Sin novedades significa que la fuente respondió y no hubo cambios; si una fuente no responde, Atalaya lo dice aparte. El estado que se muestra es un ejemplo con datos ficticios."
    }
  },
  "/transparencia": {
    "indexable": false,
    "title": "Transparencia de Atalaya GovCol: datos, fuentes y límites",
    "description": "Qué consulta Atalaya GovCol y qué no, por qué los datos del prototipo son ficticios y cómo se verifica cada novedad en su fuente original.",
    "openGraph": {
      "title": "Transparencia de Atalaya GovCol",
      "description": "Qué consulta Atalaya GovCol y qué no, por qué los datos del prototipo son ficticios y cómo se verifica cada novedad en su fuente original."
    }
  },
  "/bandeja": {
    "indexable": false,
    "title": "Bandeja de demostración (datos ficticios) | Atalaya GovCol",
    "description": "Pantalla de demostración de la bandeja de novedades. Los procesos, radicados y personas que muestra son ficticios y no deben citarse como reales.",
    "openGraph": {
      "title": "Bandeja de demostración de Atalaya GovCol",
      "description": "Demostración con datos ficticios. Ningún proceso, radicado ni persona de esta pantalla es real. Aviso informativo; no reemplaza la notificación del despacho."
    }
  },
  "/proceso/[id]": {
    "indexable": false,
    "title": "Ficha de proceso ficticio (demostración) | Atalaya GovCol",
    "description": "Ficha de demostración. El proceso, el radicado y las actuaciones que muestra son ficticios y no deben citarse como información de un proceso real.",
    "openGraph": {
      "title": "Ficha de proceso ficticio de Atalaya GovCol",
      "description": "Demostración con datos ficticios. El proceso, el radicado y las actuaciones de esta ficha no son reales."
    }
  },
  "/agenda": {
    "indexable": false,
    "title": "Agenda de demostración (datos ficticios) | Atalaya GovCol",
    "description": "Pantalla de demostración de la agenda de audiencias y diligencias. Usa datos ficticios. Incluye cálculo de apoyo con datos confirmados y verificación en el expediente.",
    "openGraph": {
      "title": "Agenda de demostración de Atalaya GovCol",
      "description": "Demostración con datos ficticios de la agenda de audiencias y diligencias. Incluye cálculo de apoyo con datos confirmados y verificación en el expediente."
    }
  },
  "/registrar": {
    "indexable": false,
    "title": "Registrar un proceso (demostración) | Atalaya GovCol",
    "description": "Pantalla de demostración del registro de radicados de 23 dígitos. Forma parte de un prototipo con datos ficticios; no es un servicio en operación.",
    "openGraph": {
      "title": "Registro de demostración de Atalaya GovCol",
      "description": "Demostración del registro de radicados de 23 dígitos. Forma parte de un prototipo con datos ficticios y no es un servicio en operación."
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
      "description": "Sitio de Atalaya GovCol, una propuesta para el reto de la Rama Judicial: una bandeja única con las novedades de procesos judiciales que hoy están en el correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y el Gestor SIUGJ. Prototipo con datos ficticios."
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
      "creativeWorkStatus": "Prototipo con datos ficticios",
      "description": "Prototipo que reúne en una sola bandeja las novedades de procesos judiciales de seis fuentes: correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ. Cada novedad lleva su fuente, la fecha y hora de consulta y un enlace al original. Usa datos ficticios, no reemplaza la notificación judicial.",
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
