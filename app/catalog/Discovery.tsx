import { categoryLabel } from "./category-label";
import { Buy } from "../commerce/client";
import { useEffect, useState, useRef } from "react";
import { Eye, ZoomIn, X, SlidersHorizontal } from "lucide-react";
import type { Store } from "../routes/browse";
import type { Product } from "./source.server";
import { dictionary } from "../content";
import { copy } from "../i18n";
export function Gallery({ item, t }: { item: Product; t: string[] }) {
  const [index, set] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const photos = item.images.filter((i) => i.url);
  return (
    <section>
      <button
        className="zoom"
        aria-label={t[30]}
        disabled={!photos.length}
        onClick={() => dialog.current?.showModal()}
      >
        <img
          key={index}
          src={photos[index]?.url || "/symbol.svg"}
          alt={item.name}
        />
        <ZoomIn />
      </button>
      <div className="flex gap-3">
        {photos.map((photo, i) => (
          <button
            key={photo.url}
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            <img width="78" src={photo.url!} alt={item.name + " " + (i + 1)} />
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label={item.name}>
        <button aria-label={t[49]} onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <img src={photos[index]?.url || "/symbol.svg"} alt={item.name} />
      </dialog>
    </section>
  );
}
export function Recent({
  preview,
  item,
  base,
  t,
}: {
  preview: boolean;
  item: Product;
  base: string;
  t: string[];
}) {
  const [recent, set] = useState<Product[]>([]);
  useEffect(() => {
    try {
      const key = "recent-" + base + (preview ? "-demo" : "-api");
      const other = (JSON.parse(localStorage.getItem(key) || "[]") as Product[])
        .filter((p) => p.id !== item.id)
        .slice(0, 4);
      set(other);
      localStorage.setItem(key, JSON.stringify([item, ...other]));
    } catch {
      return;
    }
  }, [item, base, preview]);
  return recent.length ? (
    <section>
      <h2>{t[24]}</h2>
      {recent.map((p) => (
        <a
          className="block"
          key={p.id}
          href={base + "/product/" + (p.slug || p.id)}
        >
          {p.name}
        </a>
      ))}
    </section>
  ) : null;
}
export function Products({ rows, d }: { rows: Product[]; d: Store }) {
  const Name = d.path && !d.detail ? "h2" : "h3";
  const t = dictionary(d.en);
  const base = d.en ? "/en" : "/ar";
  const [quick, set] = useState<Product>();
  const box = useRef<HTMLDialogElement>(null);
  function cost(p: Product) {
    return new Intl.NumberFormat(base.slice(1) + "-EG", {
      style: "currency",
      currency: p.currency,
      maximumFractionDigits: 2,
    }).format(p.price);
  }
  return (
    <>
      <div className="products">
        {rows.map((p) => (
          <article key={p.id}>
            <a href={base + "/product/" + (p.slug || p.id)}>
              <img
                loading={!d.path || p.id !== rows[0]?.id ? "lazy" : "eager"}
                src={p.images[0]?.url || "/symbol.svg"}
                width="320"
                height="320"
                alt={p.name}
              />
              {p.images[1]?.url && (
                <img
                  className="alternate"
                  src={p.images[1].url}
                  loading="lazy"
                  width="320"
                  height="320"
                  alt=""
                />
              )}
              <small>{categoryLabel(p.category.name, d.en)}</small>
              <Name dir="auto" className="itemName">
                {p.name}
              </Name>
              <strong>{cost(p)}</strong>
              {!p.isAvailable && <p>{t[21]}</p>}
            </a>
            <button
              aria-label={t[20] + " " + p.name}
              onClick={() => {
                set(p);
                box.current?.showModal();
              }}
            >
              <Eye size={19} />
            </button>
            <Buy item={p} />
          </article>
        ))}
      </div>
      <dialog ref={box} aria-label={t[20]}>
        <button
          aria-label={copy[d.en ? "en" : "ar"].close}
          onClick={() => box.current?.close()}
        >
          <X />
        </button>
        {quick && (
          <>
            <img
              width="240"
              src={quick.images[0]?.url || "/symbol.svg"}
              alt={quick.name}
            />
            <h2>{quick.name}</h2>
            <p>{quick.description}</p>
            <Buy item={quick} />
            <a
              className="action"
              href={base + "/product/" + (quick.slug || quick.id)}
            >
              {cost(quick)} ↗
            </a>
          </>
        )}
      </dialog>
    </>
  );
}
export function Listing({ d }: { d: Store }) {
  const t = dictionary(d.en);
  const drawer = useRef<HTMLDialogElement>(null);
  const filters = (
    <form className="filters">
      {d.term && <input type="hidden" name="term" value={d.term} />}
      {d.path.split("/").length === 1 && (
        <label>
          {t[2]}
          <select name="category" defaultValue={d.current?.id}>
            <option value="">{t[10]}</option>
            {d.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(c.name, d.en)}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        {t[26]}
        <select name="sort" defaultValue={d.sort}>
          {["id", "price", "price-desc", "name"].map((s, i) => (
            <option key={s} value={s}>
              {t[15 + i]}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          name="available"
          value="true"
          defaultChecked={d.available}
        />{" "}
        {t[14]}
      </label>
      <button className="action">{t[19]}</button>
      <a href={"/" + (d.en ? "en" : "ar") + "/" + d.path}>{t[44]}</a>
    </form>
  );
  function url(n: number) {
    const params = new URLSearchParams(d.query);
    params.set("page", String(n));
    return "?" + params;
  }
  return (
    <>
      <button className="mobile" onClick={() => drawer.current?.showModal()}>
        <SlidersHorizontal />
        {t[26]}
      </button>
      <dialog ref={drawer}>
        <button
          aria-label={copy[d.en ? "en" : "ar"].close}
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        {filters}
      </dialog>
      <div className="listing">
        <aside>{filters}</aside>
        <section>
          {d.items.length ? <Products rows={d.items} d={d} /> : <p>{t[25]}</p>}
          <div className="flex gap-6 py-6">
            {d.offset > 0 && <a href={url(d.offset - 1)}>{t[46]}</a>}
            {d.totalPages > 1 && (
              <b>
                {d.offset + 1} / {d.totalPages}
              </b>
            )}
            {d.offset + 1 < d.totalPages && (
              <a href={url(d.offset + 1)}>{t[47]}</a>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
