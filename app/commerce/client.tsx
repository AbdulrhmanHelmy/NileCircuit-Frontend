import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  actions,
  safePath,
  type Op,
  type ReadOp,
  type Result,
  type Results,
} from "./contract";
import { messages, problem, type Word } from "./messages";
import { ShoppingBag, UserRound, Heart, Bell, Check, X } from "lucide-react";
export class Issue extends Error {
  constructor(
    public status: number,
    public retry = 0,
  ) {
    super("Customer request failed");
  }
}
export async function send<K extends Op>(
  op: K,
  fields: unknown = {},
): Promise<Result<K>> {
  const checked = actions[op].safeParse(fields);
  if (!checked.success) throw new Issue(422);
  const response = await fetch("/customer", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    headers: { "X-NC-Action": "1", "Content-Type": "application/json" },
    body: JSON.stringify({ op, input: checked.data }),
  });
  if (!response.ok)
    throw new Issue(
      response.status,
      Number(response.headers.get("Retry-After")) || 0,
    );
  return response.json();
}
export function useRead<K extends ReadOp>(
  op: K,
  input: Record<string, unknown> = {},
  enabled = true,
) {
  const query = useQuery<Result<K>, Issue>({
    queryKey: ["customer", op, input],
    queryFn: () => send(op, input),
    enabled,
    retry: false,
    staleTime: 12000,
    refetchOnWindowFocus: true,
    gcTime: 0,
  });
  const { signIn } = useShop();
  useEffect(() => {
    if (query.error?.status === 401) signIn();
  }, [query.error, signIn]);
  return query;
}
type Shop = {
  en: boolean;
  base: string;
  t: ReturnType<typeof messages>;
  data?: Results["summary"] | null;
  busy: boolean;
  blocked: boolean;
  signIn: () => void;
  mutate: <K extends Op>(
    op: K,
    fields?: unknown,
    success?: (data: Result<K>) => void,
  ) => Promise<void>;
  money: (price: number, currency: string) => string;
  report: (e: unknown) => void;
};
const ShopContext = createContext<Shop | null>(null);
export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw Error("Missing storefront");
  return value;
}
export function ShopScope({
  children,
  en,
  privatePage = false,
  demo = false,
}: {
  children: ReactNode;
  en: boolean;
  privatePage?: boolean;
  demo?: boolean;
}) {
  const t = messages(en);
  const base = en ? "/en" : "/ar";
  const client = useQueryClient();
  const drawer = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [feedback, set] = useState<Word>();
  const [wait, setWait] = useState(0);
  const [ready, setReady] = useState(false);
  const { data, error, isPending, refetch } = useQuery<
    Results["summary"] | null,
    Issue
  >({
    queryKey: ["customer", "summary"],
    queryFn: () => send(privatePage ? "summary" : "preview"),
    enabled: ready && !demo,
    retry: false,
    staleTime: 10000,
    gcTime: 0,
    refetchOnWindowFocus: true,
  });

  function signIn() {
    const path = safePath(location.pathname, base.slice(1));
    location.replace(base + "/login?next=" + encodeURIComponent(path));
  }
  useEffect(() => {
    setReady(true);
    function protect(event: PageTransitionEvent) {
      if (event.persisted) location.reload();
    }
    function purge() {
      client.clear();
      if (privatePage) document.body.hidden = true;
    }
    window.addEventListener("pageshow", protect);
    window.addEventListener("pagehide", purge);
    const channel = new BroadcastChannel("nc-boundary");
    channel.onmessage = () => {
      if (!demo) {
        client.clear();
        location.reload();
      }
    };
    return () => {
      channel.close();
      window.removeEventListener("pagehide", purge);
      window.removeEventListener("pageshow", protect);
    };
  }, [client, privatePage, demo]);
  useEffect(() => {
    if (privatePage && error?.status === 401) {
      client.clear();
      location.replace(
        base +
          "/login?expired=1&next=" +
          encodeURIComponent(safePath(location.pathname, base.slice(1))),
      );
    }
  }, [privatePage, error, base, client]);
  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => {
    if (feedback === "saved" || feedback === "added") {
      const timer = setTimeout(() => set(undefined), 3200);
      return () => clearTimeout(timer);
    }
  }, [feedback]);
  function report(e: unknown) {
    if (e instanceof Issue && e.status === 401) {
      signIn();
      return;
    }
    if (e instanceof Issue && e.status === 429) setWait(e.retry);
    set(problem(e instanceof Issue ? e.status : 503));
  }
  async function mutate<K extends Op>(
    op: K,
    fields: unknown = {},
    success?: (value: Result<K>) => void,
  ) {
    if (lock.current || wait) return;
    lock.current = true;
    setBusy(true);
    set(undefined);
    try {
      const result = await send(op, fields);
      if (op === "logout") return;
      if (op !== "quote")
        await client.invalidateQueries({ queryKey: ["customer"] });
      if (op === "add") {
        const modal = document.querySelector<HTMLDialogElement>("dialog[open]");
        modal?.close();
        drawer.current?.showModal();
        set("added");
      } else if (!success) set("saved");
      success?.(result);
    } catch (e) {
      if (op === "checkout" && (!(e instanceof Issue) || e.status >= 500)) {
        location.assign(base + "/checkout/failure");
        return;
      }
      report(e);
      if (e instanceof Issue && [400, 404, 409].includes(e.status))
        await client.invalidateQueries({ queryKey: ["customer"] });
    } finally {
      if (op === "logout") {
        client.clear();
        broadcast();
        location.replace(base + "/login");
      }
      lock.current = false;
      setBusy(false);
    }
  }
  function money(price: number, currency: string) {
    return new Intl.NumberFormat(base.slice(1) + "-EG", {
      style: "currency",
      currency,
    }).format(price);
  }
  const state = {
    en,
    t,
    base,
    busy: busy || (ready && !demo && isPending),
    blocked: demo,
    data,
    mutate,
    signIn,
    money,
    report,
  };
  return (
    <ShopContext.Provider value={state}>
      {privatePage && !data ? (
        error ? (
          <main className="wrap nc panelBox">
            <p role="alert">{t[problem(error.status)]}</p>
            <button className="action" onClick={() => refetch()}>
              {t.retry}
            </button>
            <button onClick={() => mutate("logout")}>{t.logout}</button>
          </main>
        ) : (
          <Skeleton />
        )
      ) : (
        children
      )}
      {busy && (
        <div className="ncProgress" role="status" aria-label={t.loading} />
      )}
      {feedback && (
        <button
          className="toast"
          role={
            feedback === "saved" || feedback === "added" ? "status" : "alert"
          }
          onClick={() => set(undefined)}
        >
          {t[feedback]} {wait > 0 ? wait : ""}
          <X size={16} />
        </button>
      )}
      <dialog className="nc drawer" ref={drawer} aria-label={t.cart}>
        <button aria-label={t.close} onClick={() => drawer.current?.close()}>
          <X />
        </button>
        <h2>
          <ShoppingBag size={23} />
          {t.cart}
        </h2>
        {feedback && <p role="status">{t[feedback]}</p>}
        {data ? (
          <Basket compact />
        ) : isPending ? (
          <Skeleton />
        ) : (
          <a href={base + "/login"}>{t.login}</a>
        )}
      </dialog>
    </ShopContext.Provider>
  );
}
export function broadcast() {
  const channel = new BroadcastChannel("nc-boundary");
  channel.postMessage("change");
  channel.close();
}
export function Skeleton() {
  return (
    <div
      role="status"
      className="ncSkeleton wrap h-36 motion-safe:animate-pulse"
    />
  );
}
export function Toolbar() {
  const { data, t, base } = useShop();
  return (
    <div className="customerTools">
      <a aria-label={t.account} href={base + "/account"}>
        <UserRound size={21} />
        <span>{data ? t.account : t.login}</span>
      </a>
      <a aria-label={t.wishlist} href={base + "/wishlist"}>
        <Heart size={20} />
        {data && <b>{data.products.length}</b>}
      </a>
      {data && (
        <a aria-label={t.notifications} href={base + "/account/notifications"}>
          <Bell size={20} />
          <b>{data.unread}</b>
        </a>
      )}
      <a
        aria-label={t.cart}
        href={base + "/cart"}
        onClick={(event) => {
          if (data) {
            event.preventDefault();
            document.querySelector<HTMLDialogElement>(".drawer")?.showModal();
          }
        }}
      >
        <ShoppingBag size={21} />
        {data && (
          <b>
            {data.cart.cartItemList.reduce(
              (sum, line) => sum + line.quantity,
              0,
            )}
          </b>
        )}
      </a>
    </div>
  );
}
export function Buy({
  item,
  detail = false,
}: {
  item: {
    id: number;
    stock: number;
    isAvailable: boolean;
    slug?: string | null;
  };
  detail?: boolean;
}) {
  const { data, t, busy, base, blocked } = useShop();
  const saved = data?.products.some((p) => p.id === item.id);
  const { mutate } = useShop();
  const [returning, resume] = useState(false);
  const parcel = useRef<Animation | null>(null);
  useEffect(() => () => parcel.current?.cancel(), []);
  useEffect(() => {
    if (detail && data && new URLSearchParams(location.search).has("intent")) {
      resume(true);
      history.replaceState(history.state, "", location.pathname);
    }
  }, [detail, data]);
  function apply(wish: boolean, button?: HTMLButtonElement) {
    const input = document.querySelector<HTMLInputElement>(
      ".detail input[type=number]",
    );
    if (detail && !wish && input && !input.reportValidity()) return;
    const quantity = detail && input ? input.valueAsNumber : 1;
    if (!data) {
      const next = base + "/product/" + (item.slug || item.id);
      location.assign(
        base +
          "/login?next=" +
          encodeURIComponent(next) +
          "&intent=" +
          (wish ? "save" : "add") +
          "&quantity=" +
          quantity,
      );
      return;
    }
    resume(false);
    const source = button
      ?.closest("article,.detail,dialog")
      ?.querySelector("img");
    const target = document.querySelector(".customerTools a[href$='/cart']");
    if (
      !wish &&
      source &&
      target &&
      !busy &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const start = source.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      if (
        end.width &&
        end.bottom > 0 &&
        end.top < innerHeight &&
        !source.closest("dialog[open]")
      ) {
        const photo = source.cloneNode() as HTMLImageElement;
        photo.alt = "";
        photo.className = "parcel";
        photo.removeAttribute("style");
        photo.removeAttribute("loading");
        photo.style.left = start.left + start.width / 2 + "px";
        photo.style.top = start.top + start.height / 2 + "px";
        document.body.append(photo);
        const flight = photo.animate(
          [
            { transform: "translate(-50%,-50%)" },
            {
              transform:
                "translate(" +
                (end.left - start.left - start.width / 2) +
                "px," +
                (end.top - start.top - start.height / 2) +
                "px) scale(.15)",
              opacity: 0.3,
            },
          ],
          { duration: 460, easing: "cubic-bezier(.3,.05,.3,1)" },
        );
        parcel.current?.cancel();
        parcel.current = flight;
        flight.onfinish = flight.oncancel = () => {
          photo.remove();
          if (parcel.current === flight) parcel.current = null;
        };
      }
    }
    void mutate(
      wish ? (saved ? "unlike" : "like") : "add",
      wish ? { productId: item.id } : { productId: item.id, quantity },
    );
  }
  return (
    <>
      <div className="purchase">
        {item.isAvailable && item.stock > 0 && (
          <button
            className="mint"
            title={blocked ? t.demoBlock : undefined}
            disabled={busy || blocked}
            onClick={(event) => apply(false, event.currentTarget)}
          >
            <ShoppingBag size={17} />
            {t.add}
          </button>
        )}
        <button
          aria-label={saved ? t.unlike : t.like}
          title={blocked ? t.demoBlock : saved ? t.unlike : t.like}
          aria-pressed={!!saved}
          disabled={busy || blocked}
          onClick={() => apply(true)}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      {returning && <p role="status">{t.resumeAction}</p>}
    </>
  );
}
export function Basket({
  compact = false,
  review = false,
}: {
  compact?: boolean;
  review?: boolean;
}) {
  const { data, t, busy, base, mutate, money } = useShop();
  if (!data) return null;
  const { cart } = data;
  const lines = cart.cartItemList;
  if (!lines.length)
    return (
      <div className="panelBox">
        <ShoppingBag />
        <h2>{t.emptyCart}</h2>
        <a className="action" href={base + "/products"}>
          {t.shop}
        </a>
      </div>
    );
  const conflict = lines.some(
    ({ product: p, quantity }) => p.stock < quantity || !p.isAvailable,
  );
  return (
    <div
      className="basket"
      data-mode={compact ? "compact" : review ? "review" : "page"}
    >
      <section className="bagLines">
        <div className="bagHeading">
          <b>{t.quantity}</b>
          <span dir="ltr">
            {lines.reduce((count, line) => count + line.quantity, 0)}
          </span>
        </div>
        {lines.map(({ product: p, quantity, lineTotal }) => (
          <div key={p.id} className="line">
            <a
              className="bagImage"
              href={base + "/product/" + (p.slug || p.id)}
            >
              <img
                width="76"
                height="76"
                alt={p.name}
                src={p.images[0]?.url || "/symbol.svg"}
              />
            </a>
            <div>
              <a href={base + "/product/" + (p.slug || p.id)}>{p.name}</a>
              <p>
                {money(p.price, p.currency)} × {quantity}
              </p>
              {(!p.isAvailable || quantity > p.stock) && (
                <p role="alert">{t.stockError}</p>
              )}
              {!review && (
                <form
                  key={quantity}
                  onSubmit={(event) => {
                    event.preventDefault();
                    void mutate("update", {
                      productId: p.id,
                      quantity: new FormData(event.currentTarget).get(
                        "quantity",
                      ),
                    });
                  }}
                >
                  <div className="quantityEdit">
                    <label
                      htmlFor={"bag-" + (compact ? "side-" : "page-") + p.id}
                    >
                      {t.quantity}
                    </label>
                    <span className="unitsControl">
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={t.quantity + " − " + p.name}
                        onClick={(event) =>
                          event.currentTarget.parentElement
                            ?.querySelector("input")
                            ?.stepDown()
                        }
                      >
                        −
                      </button>
                      <input
                        id={"bag-" + (compact ? "side-" : "page-") + p.id}
                        name="quantity"
                        type="number"
                        required
                        min="1"
                        max={p.stock}
                        defaultValue={quantity}
                      />
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={t.quantity + " + " + p.name}
                        onClick={(event) =>
                          event.currentTarget.parentElement
                            ?.querySelector("input")
                            ?.stepUp()
                        }
                      >
                        +
                      </button>
                    </span>
                  </div>
                  <button
                    disabled={busy}
                    aria-label={t.update}
                    title={t.update}
                  >
                    <Check size={18} />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => mutate("remove", { productId: p.id })}
                  >
                    {t.remove}
                  </button>
                </form>
              )}
            </div>
            <strong>{money(lineTotal, p.currency)}</strong>
          </div>
        ))}
      </section>
      <section className="bagTotals">
        <h2>{t.summary}</h2>
        {Object.entries(cart.totals).map(([unit, total]) => (
          <div className="sum" key={unit}>
            <span>{t.subtotal}</span>
            <strong>{money(total, unit)}</strong>
          </div>
        ))}
        {!review && (
          <>
            <div className="bar">
              {compact ? (
                <a href={base + "/cart"}>{t.viewCart} ↗</a>
              ) : (
                <button
                  disabled={busy}
                  onClick={() => {
                    if (confirm(t.confirmAction)) void mutate("clear");
                  }}
                >
                  {t.clear}
                </button>
              )}
              {!conflict && Object.keys(cart.totals).length === 1 && (
                <a className="action" href={base + "/checkout"}>
                  {t.checkout} ←
                </a>
              )}
            </div>
            <a href={base + "/products"}>{t.continue}</a>
          </>
        )}
      </section>
    </div>
  );
}
