import { categoryLabel } from "../catalog/category-label";
import { ShopScope, Toolbar, Buy } from "../commerce/client";
import { Listing, Recent, Products, Gallery } from "../catalog/Discovery";
import {
  useLoaderData,
  useLocation,
  useNavigation,
  Link,
  isRouteErrorResponse,
  useRouteError,
} from "react-router";
import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Globe,
  Search,
  Menu,
  X,
  ChevronDown,
  Headphones,
  Gamepad2,
  Watch,
  Monitor,
  Smartphone,
  Laptop,
  BatteryCharging,
  House,
  Layers,
  BookOpen,
} from "lucide-react";
import { catalog, demo } from "../catalog/source.server";
import { dictionary, pages } from "../content";
import { copy } from "../i18n";
import { create } from "zustand";
const useOverlay = create(() => ({ menu: false }));
const icons = [
  Smartphone,
  Laptop,
  Headphones,
  Gamepad2,
  Watch,
  Monitor,
  BatteryCharging,
  House,
];
type Info = keyof typeof pages;
export async function loader({
  request,
  params,
}: {
  request: Request;
  params: Record<string, string | undefined>;
}) {
  const locale = params.locale;
  const path = params["*"] || "";
  const en = locale === "en";
  const t = dictionary(en);
  const info = Object.hasOwn(pages, path) ? pages[path as Info] : null;
  if (
    !["ar", "en"].includes(locale || "") ||
    (!info &&
      path &&
      !/^(products|search|categories(\/[1-9]\d*)?|product\/[a-zA-Z0-9-]{1,120})$/.test(
        path,
      ))
  )
    throw new Response(null, { status: 404 });
  const url = new URL(request.url);
  const data = info
    ? {
        categories: [],
        current: null,
        detail: null,
        items: [],
        term: "",
        sort: "id",
        offset: 0,
        available: false,
        totalPages: 0,
      }
    : await catalog(en, path, url.searchParams);
  const title =
    info?.[+en] ||
    data.detail?.name ||
    (data.current && categoryLabel(data.current.name, en)) ||
    (path === "categories"
      ? t[2]
      : path === "search"
        ? t[27] + " " + data.term
        : path
          ? t[1]
          : t[39]);
  return {
    ...data,
    path,
    en,
    title,
    info,
    demo,
    origin: new URL(process.env.SITE_ORIGIN || url.origin).origin,
    query: url.search,
  };
}
export type Store = Awaited<ReturnType<typeof loader>>;
export function meta({
  data: d,
  location,
  error,
}: {
  data?: Store;
  location: { pathname: string };
  error?: unknown;
}) {
  const en = location.pathname.startsWith("/en");
  const missing = isRouteErrorResponse(error) && error.status === 404;
  if (!d)
    return [
      {
        title:
          dictionary(en)[missing ? 35 : 38] +
          " | " +
          copy[en ? "en" : "ar"].brand,
      },
      { name: "description", content: dictionary(en)[45] },
      { name: "robots", content: "noindex" },
    ];
  const title = d.title + " | " + copy[d.en ? "en" : "ar"].brand;
  const description =
    d.info?.[2 + Number(d.en)] ||
    d.detail?.description ||
    d.title + " · " + dictionary(d.en)[45];
  const prefix = d.origin + (d.en ? "/en" : "/ar");
  const suffix = d.detail?.slug
    ? "/product/" + d.detail.slug
    : d.path
      ? "/" + d.path
      : "";
  const canonical = prefix + suffix;
  return [
    { title },
    { name: "description", content: description },
    {
      name: "robots",
      content:
        d.demo || d.query || d.path === "search" ? "noindex" : "index,follow",
    },
    { tagName: "link", rel: "canonical", href: canonical },
    ...["ar", "en", "x-default"].map((lang) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: lang,
      href: d.origin + "/" + (lang === "en" ? "en" : "ar") + suffix,
    })),
    ...Object.entries({
      title,
      description,
      url: canonical,
      type: "website",
      image: d.origin + "/social.png",
    }).map(([key, content]) => ({ property: "og:" + key, content })),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [...new Set([prefix, canonical])].map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item === canonical ? d.title : dictionary(d.en)[0],
          item,
        })),
      },
    },
  ];
}
export function ErrorBoundary() {
  const error = useRouteError();
  const en = useLocation().pathname.startsWith("/en");
  const t = dictionary(en);
  return (
    <main className="wrap py-24">
      <img src="/symbol.svg" width="120" alt="" />
      <h1>
        {isRouteErrorResponse(error) && error.status === 404 ? t[35] : t[38]}
      </h1>
      <a href={en ? "/en" : "/ar"}>{t[0]}</a> ·{" "}
      <button onClick={() => location.reload()}>
        {copy[en ? "en" : "ar"].retry}
      </button>
    </main>
  );
}
function Hero({ store: d }: { store: Store }) {
  const [slide, set] = useState(0);
  const t = dictionary(d.en);
  const group =
    d.categories.find((c) =>
      slide ? /gaming|ألعاب/i.test(c.name) : /audio|صوت/i.test(c.name),
    ) ?? (d.demo ? d.categories[slide ? 3 : 2] : undefined);
  const Arrow = d.en ? ArrowRight : ChevronLeft;
  return (
    <section
      className="hero cinema"
      data-scene={slide}
      aria-roledescription={d.en ? "carousel" : "عارض"}
    >
      <img
        key={slide}
        alt=""
        className="cinemaObject"
        src={slide ? "/gaming.webp" : "/audio-cut.webp"}
        fetchPriority="high"
      />
      <figure aria-hidden="true" className="signalRing">
        <i />
        <i />
        <i />
      </figure>
      <div key={slide + "-copy"} aria-live="polite">
        <small>
          <i /> NileCircuit {t[slide ? 11 : 12]}
        </small>
        <h1>
          {t[slide ? 40 : 7].split(" ").map((word, i) => (
            <span key={i} style={{ animationDelay: i * 65 + "ms" }}>
              {word}{" "}
            </span>
          ))}
        </h1>
        <p>{t[slide ? 41 : 8]}</p>
        <a
          className="action"
          href={
            (d.en ? "/en/" : "/ar/") +
            (group ? "categories/" + group.id : "products")
          }
        >
          {t[6]} <Arrow size={19} />
        </a>
      </div>
      <aside>
        {[29, 28].map((n, i) => (
          <button key={n} aria-label={t[n]} onClick={() => set(1 - slide)}>
            {i ? <ChevronRight /> : <ChevronLeft />}
          </button>
        ))}
      </aside>
      <b>
        <span aria-hidden="true">0{slide + 1}</span>
        {[0, 1].map((n) => (
          <button
            key={n}
            aria-label={t[n ? 40 : 7]}
            aria-pressed={slide === n}
            onClick={() => set(n)}
          />
        ))}
      </b>
    </section>
  );
}
function categoryArt(name: string, fallback: number) {
  const index =
    fallback >= 0
      ? fallback
      : [
          /mobile|mobiles|هواتف/i,
          /laptop|حاسوب/i,
          /audio|صوت/i,
          /gaming|ألعاب/i,
          /wearable|ساعات/i,
          /monitor|شاشات/i,
          /charging|شحن/i,
          /smart home|منزل/i,
        ].findIndex((pattern) => pattern.test(name));
  return index >= 0 ? (
    <img src={"/collection-" + index + ".webp"} alt="" loading="lazy" />
  ) : null;
}

export default function Browse() {
  const d = useLoaderData<typeof loader>();
  const { en, path, detail: p, categories, items } = d;
  const t = dictionary(en);
  const lang = en ? "en" : "ar";
  const base = "/" + lang;
  const c = copy[lang];
  const open = useOverlay((s) => s.menu);
  const [term, setTerm] = useState("");
  const [suggesting, showSuggestions] = useState(false);
  useEffect(() => {
    useOverlay.setState({ menu: false });
    showSuggestions(false);
    setTerm("");
  }, [path, d.query]);
  const computers =
    categories.find((group) =>
      /laptop|computers|حاسوب|حواسيب/i.test(group.name),
    ) ?? (d.demo ? categories[1] : undefined);
  const gaming = categories.find((group) => /gaming|ألعاب/i.test(group.name));
  const seen = new Set<number>();
  const mixed = items.filter((item) => {
    if (seen.has(item.category.id)) return false;
    seen.add(item.category.id);
    return true;
  });
  const ordered = [...mixed, ...items.filter((item) => !mixed.includes(item))];
  const shelves = [ordered.slice(0, 4), ordered.slice(4, 8)];
  const loading = useNavigation().state === "loading";
  const categoryLinks = categories.map((group, i) => {
    const Icon = icons[i % 8];
    return (
      <Link key={group.id} to={base + "/categories/" + group.id}>
        {categoryArt(group.name, d.demo ? i : -1) ?? <Icon />}
        {categoryLabel(group.name, en)}
      </Link>
    );
  });
  const infoLinks = Object.entries(pages).map(([key, value]) => (
    <a key={key} href={base + "/" + key}>
      {value[Number(en)]}
    </a>
  ));
  const collections = ["gaming|ألعاب", "audio|صوت", "smart|ذكي"].map(
    (pattern, i) => {
      const group = categories.find(
        (g) =>
          new RegExp(pattern, "i").test(g.name) ||
          (d.demo && g.id === [4, 3, 8][i]),
      );
      const Icon = [Gamepad2, Headphones, Watch][i];
      return (
        <a
          key={pattern}
          href={
            base +
            (group ? "/categories/" + group.id : "/search?term=" + t[i + 11])
          }
        >
          <Icon />
          {t[i + 11]} ↗
        </a>
      );
    },
  );
  return (
    <ShopScope en={en} demo={d.demo}>
      <a className="sr-only focus:not-sr-only" href="#main">
        {c.skip}
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") useOverlay.setState({ menu: false });
        }}
      >
        <div className="strip">
          <div className="wrap row">
            <span>
              {c.demo}
              {d.demo ? " • " + t[32] : ""}
            </span>
            <a href={base + "/guides"}>
              <BookOpen size={16} />
              {t[45]}
            </a>
          </div>
        </div>
        <div className="wrap row mast">
          <a href={base}>
            <img width="182" src={"/" + lang + ".svg"} alt={c.brand} />
          </a>
          <form
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                showSuggestions(false);
            }}
            onKeyDown={(event) => {
              if (["ArrowDown", "ArrowUp"].includes(event.key)) {
                const links = Array.from(
                  event.currentTarget.querySelectorAll<HTMLAnchorElement>(
                    ".searchPanel a",
                  ),
                );
                if (!links.length) return;
                event.preventDefault();
                const active = links.findIndex((link) => link === event.target);
                const next = active + (event.key === "ArrowDown" ? 1 : -1);
                if (next < 0)
                  event.currentTarget.querySelector("input")?.focus();
                else links[next % links.length].focus();
              }
              if (event.key === "Escape") {
                showSuggestions(false);
                event.currentTarget.querySelector("input")?.focus();
              }
            }}
            role="search"
            action={base + "/search"}
          >
            <input
              name="term"
              autoComplete="off"
              aria-controls={
                suggesting && term.trim() ? "searchPanel" : undefined
              }
              maxLength={100}
              aria-label={t[3]}
              placeholder={t[3]}
              key={d.term}
              defaultValue={d.term}

              onChange={(e) => {
                setTerm(e.target.value);
                showSuggestions(true);
              }}
            />
            {suggesting && term.trim() && (
              <div className="searchPanel" id="searchPanel">
                <strong>
                  {en ? "Search the collection" : "ابحث في المجموعة"}
                </strong>
                {items
                  .filter((item) =>
                    item.name
                      .toLocaleLowerCase()
                      .includes(term.trim().toLocaleLowerCase()),
                  )
                  .slice(0, 4)
                  .map((item) => (
                    <a
                      key={item.id}
                      href={base + "/product/" + (item.slug || item.id)}
                    >
                      <img
                        width="52"
                        height="52"
                        src={item.images[0]?.url || "/symbol.svg"}
                        alt=""
                      />
                      <bdi>{item.name}</bdi>
                      <span>
                        {new Intl.NumberFormat(lang + "-EG", {
                          style: "currency",
                          currency: item.currency,
                        }).format(item.price)}
                      </span>
                    </a>
                  ))}
                <a
                  href={
                    base + "/search?term=" + encodeURIComponent(term.trim())
                  }
                >
                  {t[27]} <bdi>{term}</bdi> ↗
                </a>
              </div>
            )}
            <button aria-label={t[42]}>
              <Search size={21} />
            </button>
          </form>
          <Toolbar />
          <a
            lang={en ? "ar" : "en"}
            href={"/" + (en ? "ar" : "en") + locationSuffix(path, d.query)}
            onClick={() =>
              (document.cookie =
                "locale=" +
                (en ? "ar" : "en") +
                "; Path=/; SameSite=Lax; Max-Age=31536000")
            }
          >
            <Globe size={18} />
            {c.other}
          </a>
          <button
            className="mobile"
            aria-label={t[2]}
            aria-expanded={open}
            onClick={() => useOverlay.setState({ menu: !open })}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav className="wrap">
          <button
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => useOverlay.setState({ menu: !open })}
          >
            <Layers size={19} />
            {t[2]}
            <ChevronDown size={16} />
          </button>
          <Link to={base + "/products"}>{t[1]}</Link>
          {collections}
          <a href={base + "/guides"}>{pages.guides[+en]}</a>
          <a href={base + "/about"}>{pages.about[+en]}</a>
        </nav>
        <section hidden={!open} id="menu" className="wrap">
          <Link to={base + "/products"}>{t[1]}</Link>
          <div className="groups">
            {categoryLinks.length ? categoryLinks : c.empty}
          </div>
        </section>
      </header>
      <main className="wrap" key={path} id="main">
        {loading && (
          <div
            role="status"
            className="h-32 motion-safe:animate-pulse bg-white"
          />
        )}
        {!path ? (
          <>
            <Hero store={d} />
            <div className="row">
              <h2>{t[9]}</h2>
              <a href={base + "/categories"}>{t[10]} ↗</a>
            </div>
            <div className="groups">
              {categoryLinks.length ? categoryLinks : c.empty}
            </div>
            {[t[5], d.demo ? t[4] : t[48]].map((label, i) => (
              <section className="shelf" key={label}>
                {i === 1 && (
                  <a
                    className="soundStory"
                    href={base + "/categories/" + gaming?.id}
                    hidden={!gaming}
                  >
                    <img src="/gaming.webp" alt="" loading="lazy" />
                    <div>
                      <small>NILECIRCUIT / 02</small>
                      <h2>{en ? "Into the game" : "في قلب اللعبة"}</h2>
                      <span>{t[11]} ↗</span>
                    </div>
                  </a>
                )}
                <div className="row">
                  <h2>{label}</h2>
                  <a href={base + "/products"}>{t[10]} ↗</a>
                </div>
                {items.length ? <Products d={d} rows={shelves[i]} /> : t[25]}
              </section>
            ))}
            {computers && (
              <a
                href={base + "/categories/" + computers.id}
                className="workScene"
              >
                <img
                  src="/workdesk.webp"
                  width="1560"
                  height="600"
                  alt=""
                  loading="lazy"
                />
                <div>
                  <small>{categoryLabel(computers.name, en)}</small>
                  <h2>{en ? "A desk of your own" : "مكتب على ذوقك"}</h2>
                  <span>{t[6]} ↗</span>
                </div>
              </a>
            )}
            <div className="collections">{collections}</div>
            <a className="editor" href={base + "/guides"}>
              <BookOpen />
              {pages.guides[+en]} ↗
            </a>
            <div className="row benefits">
              <span>{t[33]}</span>
              <span>{t[34]}</span>
              <span>{t[31]}</span>
            </div>
          </>
        ) : (
          <>
            <div className="crumb">
              <a href={base}>{t[0]}</a> /{" "}
              <Link to={base + "/products"}>{t[1]}</Link>
              {p && (
                <>
                  {" "}
                  /{" "}
                  <a href={base + "/categories/" + p.category.id}>
                    {categoryLabel(p.category.name, en)}
                  </a>
                </>
              )}
            </div>
            {p ? (
              <>
                <div className="detail">
                  <Gallery key={p.id} item={p} t={t} />
                  <section>
                    <small>{categoryLabel(p.category.name, en)}</small>
                    <h1>{p.name}</h1>
                    <strong>
                      {new Intl.NumberFormat(lang + "-EG", {
                        style: "currency",
                        currency: p.currency,
                      }).format(p.price)}
                    </strong>
                    <p className="specLead">{p.description}</p>
                    <dl className="specGrid">
                      <div>
                        <dt>{t[2]}</dt>
                        <dd>{categoryLabel(p.category.name, en)}</dd>
                      </div>
                      <div>
                        <dt>{t[37]}</dt>
                        <dd dir="ltr">{p.sku || p.id}</dd>
                      </div>
                    </dl>

                    <p className="stockLine" data-stock={p.isAvailable}>
                      {p.isAvailable ? t[36] + " · " + p.stock : t[21]}
                    </p>
                    {p.isAvailable && p.stock > 0 && (
                      <div className="itemUnits">
                        <label htmlFor="itemNumber">{t[22]}</label>
                        <div dir="ltr">
                          <button
                            type="button"
                            aria-label={t[22] + " −"}
                            onClick={(event) =>
                              event.currentTarget.parentElement
                                ?.querySelector("input")
                                ?.stepDown()
                            }
                          >
                            −
                          </button>
                          <input
                            id="itemNumber"
                            type="number"
                            min="1"
                            max={p.stock}
                            required
                            defaultValue={Math.max(
                              1,
                              Math.min(
                                p.stock,
                                Number(
                                  new URLSearchParams(d.query).get("quantity"),
                                ) || 1,
                              ),
                            )}
                          />
                          <button
                            type="button"
                            aria-label={t[22] + " +"}
                            onClick={(event) =>
                              event.currentTarget.parentElement
                                ?.querySelector("input")
                                ?.stepUp()
                            }
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}
                    <Buy item={p} detail />
                  </section>
                </div>
                <h2>{t[23]}</h2>
                <Products
                  d={d}
                  rows={items.filter((row) => row.id !== p.id).slice(0, 4)}
                />
                <Recent preview={d.demo} item={p} base={base} t={t} />
              </>
            ) : (
              <>
                {d.info ? (
                  <h1>{d.title}</h1>
                ) : (
                  <div
                    className="collectionTitle"
                    data-search={Boolean(d.term)}
                  >
                    <div>
                      <small>
                        {en ? "NileCircuit / Catalog" : "نايل سيركت / الكتالوج"}
                      </small>
                      <h1>{d.title}</h1>
                      {d.term && <a href={base + "/products"}>{t[44]} ×</a>}
                    </div>
                    {d.term && items.length ? (
                      <div className="matchArt" aria-hidden="true">
                        {items.slice(0, 3).map((row) => (
                          <img
                            key={row.id}
                            src={row.images[0]?.url || "/symbol.svg"}
                            alt=""
                          />
                        ))}
                      </div>
                    ) : d.current ? (
                      categoryArt(d.current.name, -1)
                    ) : (
                      <img
                        className="catalogStudio"
                        alt=""
                        src="/workdesk.webp"
                      />
                    )}
                  </div>
                )}
                {d.info ? (
                  <article className="prose">
                    {d.info[2 + Number(en)]}
                    {path === "contact" && (
                      <a
                        className="block underline"
                        href="https://github.com/AbdulrhmanHelmy/NileCircuit-Frontend/issues"
                      >
                        GitHub
                      </a>
                    )}
                  </article>
                ) : path === "categories" ? (
                  <div className="groups">
                    {categoryLinks.length ? categoryLinks : c.empty}
                  </div>
                ) : (
                  <Listing d={d} />
                )}
              </>
            )}
          </>
        )}
      </main>
      <footer>
        <div className="wrap">
          <img width="176" src={"/" + lang + "-light.svg"} alt={c.brand} />
          <p>{c.demo} · © NileCircuit</p>
          <div>{infoLinks}</div>
        </div>
      </footer>
    </ShopScope>
  );
}
function locationSuffix(path: string, query: string) {
  return (path ? "/" + path : "") + query;
}
