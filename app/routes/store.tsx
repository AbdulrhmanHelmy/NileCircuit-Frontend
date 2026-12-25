import { useQuery } from "@tanstack/react-query";
import { useLoaderData } from "react-router";
import { create } from "zustand";
import { Languages, LayoutGrid, X } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { copy } from "../i18n";
import { categories } from "../api";
import { Button } from "../components/Button";
const useMenu = create(() => ({ open: false }));
export function loader({ params }: { params: { locale?: string } }) {
  if (params.locale !== "ar" && params.locale !== "en")
    throw new Response(null, { status: 404 });
  return params.locale;
}
export function meta({ data }: { data?: string }) {
  const t = copy[data === "en" ? "en" : "ar"];
  return [
    { title: t.brand + " | " + t.title },
    { name: "description", content: t.demo },
    { name: "robots", content: "noindex" },
    { property: "og:image", content: "/social.png" },
  ];
}
export default function Store() {
  const locale = useLoaderData<typeof loader>();
  const t = copy[locale];
  const other = locale === "ar" ? "en" : "ar";
  const open = useMenu((s) => s.open);
  const list = useQuery({
    queryKey: ["categories"],
    queryFn: categories,
    enabled: open,
    retry: 1,
  });
  return (
    <MotionConfig reducedMotion="user">
      <a className="sr-only focus:not-sr-only" href="#main">
        {t.skip}
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") useMenu.setState({ open: false });
        }}
      >
        <nav className="flex items-center gap-5 py-6 flex-wrap">
          <a href={"/" + locale} className="me-auto">
            <img width="182" src={"/" + locale + ".svg"} alt={t.brand} />
          </a>
          <a
            href={"/" + other}
            lang={other}
            onClick={() => {
              document.cookie =
                "locale=" + other + "; Path=/; Max-Age=31536000; SameSite=Lax";
            }}
            className="flex gap-2 items-center"
          >
            <Languages size={19} />
            {t.other}
          </a>
          <Button
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => useMenu.setState({ open: !open })}
          >
            {open ? <X /> : <LayoutGrid />}
            {t.menu}
          </Button>
        </nav>
        <section
          id="menu"
          hidden={!open}
          className="bg-white p-6 mb-4 rounded-xl"
          aria-live="polite"
        >
          {list.isPending ? (
            <div
              role="status"
              className="h-10 bg-gray-100 motion-safe:animate-pulse"
            />
          ) : list.isError ? (
            <div role="alert">
              {t.error}
              <Button onClick={() => list.refetch()}>{t.retry}</Button>
            </div>
          ) : list.data.length ? (
            <ul className="grid sm:grid-cols-3">
              {list.data.map((item) => (
                <li key={item.id}>{item.name}</li>
              ))}
            </ul>
          ) : (
            t.empty
          )}
        </section>
      </header>
      <main id="main">
        <motion.section
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          className="panel"
        >
          <img src="/symbol.svg" width="146" alt="" />
          <h1>{t.title}</h1>
          <p>{t.demo}</p>
        </motion.section>
      </main>
      <footer className="flex items-center justify-between p-5 mt-6 rounded-xl bg-navy text-white">
        <img src={"/" + locale + "-light.svg"} alt={t.brand} width="134" />
        <b>© NileCircuit</b>
      </footer>
    </MotionConfig>
  );
}
