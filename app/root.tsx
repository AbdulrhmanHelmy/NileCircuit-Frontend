import "./commerce/customer.css";
import { useState, useEffect } from "react";
import { Links, Meta, Outlet, Scripts, useLocation } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/cairo/arabic-700.css";
import "@fontsource/cairo/arabic-400.css";
import "@fontsource/manrope/latin-800.css";
import "./style.css";
export default function Root() {
  const [client] = useState(() => new QueryClient());
  useEffect(() => {
    document.documentElement.dataset.ready = "yes";
  }, []);
  const en = useLocation().pathname.split("/")[1] === "en";
  return (
    <html lang={en ? "en" : "ar"} dir={en ? "ltr" : "rtl"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/symbol.svg" />
        <Meta />
        <Links />
      </head>
      <body>
        <QueryClientProvider client={client}>
          <Outlet />
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  );
}
