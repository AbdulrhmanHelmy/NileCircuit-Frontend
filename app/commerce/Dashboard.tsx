import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  ChevronRight,
  Heart,
  Home,
  LockKeyhole,
  MapPin,
  Package,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import { Field } from "./Access";
import { Buy, Skeleton, useShop, useRead, type Issue } from "./client";
import { type Address, type Order, type Item } from "./contract";
import { problem, stateLabel } from "./messages";
import { OrderPanel } from "./Checkout";
export function ReadState({
  query,
  children,
}: {
  query: { isPending: boolean; error: Issue | null; refetch: () => unknown };
  children: ReactNode;
}) {
  const { t } = useShop();
  if (query.isPending) return <Skeleton />;
  if (query.error)
    return (
      <div className="panelBox">
        <p role="alert">{t[problem(query.error.status)]}</p>
        <button onClick={() => query.refetch()}>{t.retry}</button>
      </div>
    );
  return <>{children}</>;
}
export function Dashboard({ path }: { path: string }) {
  const { base, data, t } = useShop();
  useEffect(() => {
    const tab = document.querySelector<HTMLElement>(
      ".nc .tabs a[aria-current=page]",
    );
    const rail = tab?.parentElement;
    if (!tab || !rail || rail.scrollWidth <= rail.clientWidth) return;
    rail.scrollLeft +=
      tab.getBoundingClientRect().left -
      rail.getBoundingClientRect().left -
      (rail.clientWidth - tab.clientWidth) / 2;
  }, [path]);
  const links = [
    ["account", "overview", Home],
    ["account/profile", "profile", UserRound],
    ["account/addresses", "addresses", MapPin],
    ["account/orders", "orders", Package],
    ["wishlist", "wishlist", Heart],
    ["account/notifications", "notifications", Bell],
    ["account/security", "security", LockKeyhole],
  ] as const;
  return (
    <div className="deck">
      <aside className="tabs">
        <div className="identity">
          <b>{data?.user.username.slice(0, 1)}</b>
          <span>
            <bdi>{data?.user.username}</bdi>
            <small>{t.customer}</small>
          </span>
        </div>
        {data?.administrator && (
          <a href={base + "/admin"}>
            {base === "/ar" ? "الإدارة" : "Administration"}
          </a>
        )}
        {links.map(([url, title, Icon]) => (
          <a
            key={url}
            aria-current={
              path === url || (path.startsWith(url + "/") && url !== "account")
                ? "page"
                : undefined
            }
            href={base + "/" + url}
          >
            <Icon size={17} />
            {t[title]}
            {title === "notifications" && !!data?.unread && (
              <b>{data.unread}</b>
            )}
          </a>
        ))}
      </aside>
      <section>
        {path !== "account" && (
          <div className="areaHeading">
            {links
              .filter(
                ([url]) =>
                  path === url ||
                  (path.startsWith(url + "/") && url !== "account"),
              )
              .map(([url, title, Icon]) => (
                <div key={url}>
                  <Icon size={26} />
                  <h2>{t[title]}</h2>
                </div>
              ))}
            <a href={base + "/account"}>{t.overview} ↗</a>
          </div>
        )}
        {path === "account" ? (
          <Overview />
        ) : path === "account/profile" ? (
          <Profile />
        ) : path === "account/security" ? (
          <div className="panelBox">
            <LockKeyhole />
            <h2>{t.security}</h2>
            <p>{t.securityText}</p>
            <a href={base + "/forgot-password"} className="action">
              {t.forgotTitle}
            </a>
          </div>
        ) : path === "account/addresses" ? (
          <Addresses />
        ) : path === "account/orders" ? (
          <History />
        ) : path === "wishlist" ? (
          <Saved />
        ) : path === "account/notifications" ? (
          <History alerts />
        ) : (
          <OrderPanel id={Number(path.split("/").at(-1))} />
        )}
      </section>
    </div>
  );
}
function Overview() {
  const { data, t, base } = useShop();
  if (!data) return null;
  const stats = [
    [
      "cart",
      data.cart.cartItemList.reduce((sum, i) => sum + i.quantity, 0),
      "cart",
    ],
    ["wishlist", data.products.length, "wishlist"],
    ["notifications", data.unread, "account/notifications"],
  ] as const;
  return (
    <>
      <section className="intro">
        <img src="/audio-cut.webp" width="240" alt="" />
        <small>{t.customer}</small>
        <h2>
          {t.welcome}، <bdi>{data.user.username}</bdi>
        </h2>
        <p dir="ltr">{data.user.email}</p>
      </section>
      <div className="tiles">
        {stats.map(([label, n, url]) => (
          <a className="tile" key={label} href={base + "/" + url}>
            <span>{t[label]}</span>
            <strong>{n}</strong>
            <ChevronRight size={18} className="rtl:rotate-180" />
          </a>
        ))}
      </div>
      <h2>{t.latest}</h2>
      <History short />
    </>
  );
}
function Profile() {
  const { data, t, busy, mutate } = useShop();
  if (!data) return null;
  const p = data.user;
  return (
    <section className="panelBox">
      <div className="stamp">
        <UserRound />
        {t.profile}
      </div>
      <form
        className="profileFields"
        key={p.username}
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          void mutate(
            "rename",
            Object.fromEntries(new FormData(event.currentTarget)),
          );
        }}
      >
        <Field
          label={t.username}
          name="username"
          autoComplete="name"
          maxLength={80}
          defaultValue={p.username}
        />
        <Field
          label={t.email}
          value={p.email}
          type="email"
          readOnly
          dir="ltr"
        />
        {p.verified && (
          <div className="stamp">
            <CheckCircle2 size={19} />
            {t.verifiedLabel}
          </div>
        )}
        <button className="action" disabled={busy}>
          {t.save}
        </button>
      </form>
    </section>
  );
}
function Addresses() {
  const { t, mutate, busy } = useShop();
  const list = useRead("addresses");
  const [current, select] = useState<Address>();
  return (
    <ReadState query={list}>
      <div className="panelBox addressCards">
        {!list.data?.length && <p>{t.empty}</p>}
        {list.data?.map((a) => (
          <div className="line addressRow" key={a.id}>
            <MapPin />
            <div>
              <b>{a.label}</b>
              <p>{a.address}</p>
              <bdi>{a.phone}</bdi>
            </div>
            <button
              onClick={() => {
                select(a);
                document.getElementById("address-form")?.focus();
              }}
            >
              {t.edit}
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (confirm(t.confirmAction))
                  void mutate("deleteAddress", { id: a.id }, () =>
                    select(undefined),
                  );
              }}
            >
              {t.deleteAddress}
            </button>
          </div>
        ))}
      </div>
      <section className="panelBox">
        <h2 tabIndex={-1} id="address-form">
          {current ? t.edit : t.newAddress}
        </h2>
        <form
          method="post"
          key={current?.id || "create"}
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            void mutate(
              "saveAddress",
              { ...Object.fromEntries(new FormData(form)), id: current?.id },
              () => {
                form.reset();
                select(undefined);
              },
            );
          }}
        >
          <Field
            label={t.label}
            name="label"
            maxLength={80}
            defaultValue={current?.label}
          />
          <Field
            label={t.address}
            name="address"
            autoComplete="street-address"
            maxLength={255}
            defaultValue={current?.address}
            placeholder={t.addressHint}
          />
          <Field
            label={t.phone}
            name="phone"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            maxLength={30}
            defaultValue={current?.phone}
            placeholder={t.phoneHelp}
          />
          <div className="bar">
            <button disabled={busy} className="action">
              {t.saveAddress}
            </button>
            {current && (
              <button type="button" onClick={() => select(undefined)}>
                {t.back}
              </button>
            )}
          </div>
        </form>
      </section>
    </ReadState>
  );
}
function Saved() {
  const { t, data, base, money } = useShop();
  if (!data?.products.length)
    return (
      <div className="panelBox">
        <Heart />
        <h2>{t.emptyWish}</h2>
        <a className="action" href={base + "/products"}>
          {t.shop}
        </a>
      </div>
    );
  return (
    <div className="saved">
      {data.products.map((p: Item) => (
        <div key={p.id} className="panelBox">
          <a
            className="savedObject"
            href={base + "/product/" + (p.slug || p.id)}
          >
            <img src={p.images[0]?.url || "/symbol.svg"} alt={p.name} />
            <h3 dir="auto">{p.name}</h3>
            <b>{money(p.price, p.currency)}</b>
          </a>
          <Buy item={p} />
        </div>
      ))}
    </div>
  );
}
function History({
  alerts = false,
  short = false,
}: {
  alerts?: boolean;
  short?: boolean;
}) {
  const { t, en, base, busy, mutate } = useShop();
  const [page, setPage] = useState(0);
  const orders = useRead("orders", { page }, !alerts);
  const notifications = useRead("notifications", { page }, alerts);
  const query = alerts ? notifications : orders;
  return (
    <ReadState query={query}>
      <div className="panelBox accountHistory">
        <div className="historyCount">
          <b>{alerts ? t.notifications : t.orders}</b>
          <bdi>
            {(query.data?.items.length || 0).toLocaleString(
              en ? "en-EG" : "ar-EG",
            )}
          </bdi>
        </div>
        {!query.data?.items.length && <p>{t.empty}</p>}
        {alerts
          ? notifications.data?.items.map((note) => (
              <div className="line" key={note.id}>
                <Bell color={note.readAt ? "#788493" : "#087565"} />
                <div>
                  <h3>{stateLabel(note.eventType, en)}</h3>
                  <time>
                    {new Intl.DateTimeFormat(en ? "en-EG" : "ar-EG", {
                      dateStyle: "medium",
                    }).format(new Date(note.createdAt))}
                  </time>
                  {note.orderId && (
                    <a
                      className="block"
                      href={base + "/account/orders/" + note.orderId}
                    >
                      {t.order} #{note.orderId}
                    </a>
                  )}
                </div>
                {!note.readAt && (
                  <button
                    disabled={busy}
                    onClick={() => mutate("mark", { id: note.id })}
                  >
                    {t.mark}
                  </button>
                )}
              </div>
            ))
          : orders.data?.items
              .slice(0, short ? 3 : 10)
              .map((order) => <OrderRow key={order.id} order={order} />)}
        {short ? (
          <a className="block pt-5" href={base + "/account/orders"}>
            {t.all} ↗
          </a>
        ) : (
          <div className="pager">
            {page > 0 && (
              <button onClick={() => setPage(page - 1)}>{t.previous}</button>
            )}
            {query.data && query.data.totalPages > page + 1 && (
              <button onClick={() => setPage(page + 1)}>{t.next}</button>
            )}
          </div>
        )}
      </div>
    </ReadState>
  );
}
function OrderRow({ order }: { order: Order }) {
  const { base, money, t, en } = useShop();
  return (
    <a className="line historyLine" href={base + "/account/orders/" + order.id}>
      <Package />
      <div>
        <b>
          {t.order} #{order.id}
        </b>
        <p dir="auto">{order.orderItems[0]?.productName}</p>
        {order.trackingNumber && (
          <small>
            {t.tracking} · <bdi>{order.trackingNumber}</bdi>
          </small>
        )}
        {order.orderItems.length > 1 && (
          <small>+ {order.orderItems.length - 1}</small>
        )}
      </div>
      <span className="status" data-state={order.orderStatus}>
        {stateLabel(order.orderStatus, en)}
      </span>
      <strong>{money(order.totalAmount, order.currency)}</strong>
      <ChevronRight className="rtl:rotate-180" size={16} />
    </a>
  );
}
