import { useState, useRef, type FormEvent } from "react";
import {
  CheckCircle2,
  Package,
  Truck,
  FlaskConical,
  MapPin,
  Inbox,
} from "lucide-react";
import { Basket, useShop, useRead } from "./client";
import { stateLabel } from "./messages";
import { Field } from "./Access";
import { ReadState } from "./Dashboard";
import type { Order, Results } from "./contract";
type Choice = "cod" | "selectTest";
export function Checkout() {
  const { t, data, base, mutate, money, busy } = useShop();
  const saved = useRead("addresses");
  const [selected, choose] = useState(0);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<Results["quote"]>();
  const [method, setMethod] = useState<Choice>("cod");
  const [review, setReview] = useState(false);
  const lock = useRef(false);
  const current = saved.data?.find((p) => p.id === selected);
  if (!data?.cart.cartItemList.length) return <Basket />;
  const units = Object.keys(data.cart.totals);
  const invalid =
    units.length !== 1 ||
    data.cart.cartItemList.some(
      ({ product: p, quantity }) => p.stock < quantity || !p.isAvailable,
    );
  const currency = units[0];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !data.lab || invalid || busy || lock.current) return;
    if (code && !coupon) return;
    if (!review) {
      setReview(true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => document.getElementById("review")?.focus()),
      );
      return;
    }
    const input = Object.fromEntries(new FormData(event.currentTarget));
    lock.current = true;
    void mutate(
      "checkout",
      {
        address: input.address,
        phone1: input.phone1,
        phone2: input.phone2,
        couponCode: coupon?.code,
        revision: data.revision,
      },
      (order) => {
        location.replace(
          base + "/checkout/success?order=" + order.id + "&method=" + method,
        );
      },
    ).finally(() => {
      lock.current = false;
    });
  }
  return (
    <>
      <nav aria-label={t.checkout} className="steps" data-review={review}>
        <a href={base + "/cart"}>01 · {t.cart}</a>
        <b aria-current={!review ? "step" : undefined}>02 · {t.delivery}</b>
        <b aria-current={review ? "step" : undefined}>03 · {t.review}</b>
      </nav>
      <p className="checkoutNote">{t.checkoutDemo}</p>
      <div className="checkoutGrid">
        <aside className="orderVisual">
          <img
            src={
              data.cart.cartItemList[0].product.images[0]?.url || "/symbol.svg"
            }
            alt=""
          />
          <div>
            <small>{t.summary}</small>
            <strong>
              {Object.entries(data.cart.totals).map(([currency, amount]) => (
                <bdi key={currency}>{money(amount, currency)}</bdi>
              ))}
            </strong>
          </div>
          <a href={base + "/cart"}>{t.edit} ↗</a>
        </aside>
        <section className="panelBox">
          <div className="stamp">
            <MapPin />
            {t.delivery}
          </div>
          <h2>{data.user.username}</h2>
          <p>{data.user.email}</p>
          <ReadState query={saved}>
            <form
              method="post"
              onSubmit={submit}
              onChange={() => setReview(false)}
            >
              <label>
                {t.addresses}
                <select
                  value={selected}
                  onChange={(e) => choose(+e.target.value)}
                >
                  <option value="0">{t.newAddress}</option>
                  {saved.data?.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label} · {a.address}
                    </option>
                  ))}
                </select>
              </label>
              <div key={selected}>
                <Field
                  label={t.address}
                  name="address"
                  maxLength={255}
                  placeholder={t.addressHint}
                  autoComplete="street-address"
                  defaultValue={current?.address}
                />
                <Field
                  name="phone1"
                  label={t.phone1}
                  type="tel"
                  dir="ltr"
                  placeholder={t.phoneHelp}
                  autoComplete="tel"
                  defaultValue={current?.phone}
                  maxLength={30}
                />
              </div>
              <Field
                name="phone2"
                label={t.phone2}
                optional
                type="tel"
                dir="ltr"
                maxLength={30}
              />
              <a href={base + "/account/addresses"}>{t.saveAddress} ↗</a>
              <h2>{t.payment}</h2>
              {data.lab ? (
                <>
                  <label className="choice">
                    <input
                      type="radio"
                      name="choice"
                      value="cod"
                      checked={method === "cod"}
                      onChange={() => setMethod("cod")}
                    />
                    <Truck />
                    {t.cod}
                  </label>
                  <label className="choice">
                    <input
                      type="radio"
                      name="choice"
                      value="selectTest"
                      checked={method === "selectTest"}
                      onChange={() => setMethod("selectTest")}
                    />
                    <FlaskConical />
                    {t.selectTest}
                  </label>
                </>
              ) : (
                <p role="note">{t.disabled}</p>
              )}
              <p>{t.noDelivery}</p>
              {invalid && <p role="alert">{t.stockError}</p>}
              {code && !coupon && <small>{t.validateFirst}</small>}
              <div id="review" tabIndex={-1}>
                {review && (
                  <p>
                    {t.review} · {t[method]} · {t.lab}
                  </p>
                )}
              </div>
              <button
                className="action"
                disabled={busy || invalid || !data.lab || (!!code && !coupon)}
              >
                {review ? t.place : t.review}
              </button>
              {review && (
                <button type="button" onClick={() => setReview(false)}>
                  {t.edit}
                </button>
              )}
            </form>
          </ReadState>
        </section>
        <section>
          <div className="panelBox">
            <h2>{t.summary}</h2>
            <a href={base + "/cart"}>{t.edit} ↗</a>
          </div>
          <Basket review />
          <div className="panelBox">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setCoupon(undefined);
                setReview(false);
                void mutate("quote", { code }, setCoupon);
              }}
            >
              <Field
                label={t.couponCode}
                name="code"
                value={code}
                maxLength={64}
                onChange={(e) => {
                  setCoupon(undefined);
                  setReview(false);
                  setCode(e.target.value);
                }}
              />
              <button disabled={busy || invalid || !code}>{t.apply}</button>
            </form>
            {coupon && (
              <>
                <div className="sum">
                  {t.discount}
                  <strong>{money(coupon.discount, currency)}</strong>
                </div>
                <div className="sum">
                  {t.quote}
                  <strong>{money(coupon.total, currency)}</strong>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
export function Outcome({ success }: { success: boolean }) {
  const { t, base, data } = useShop();
  const params = new URLSearchParams(
    typeof window === "undefined" ? "" : location.search,
  );
  const selectedOrder = params.get("order");
  const id = selectedOrder === null ? data?.lastOrder : Number(selectedOrder);
  return success && id && Number.isSafeInteger(id) && id > 0 ? (
    <OrderPanel
      id={id}
      confirmation
      preferred={params.get("method") === "selectTest" ? "selectTest" : "cod"}
    />
  ) : (
    <div className="panelBox">
      <Inbox />
      <h2>{t.checkOrder}</h2>
      <p>{t.resume}</p>
      <a className="action" href={base + "/account/orders"}>
        {t.orders}
      </a>
      <a className="block py-3" href={base + "/checkout"}>
        {t.retry}
      </a>
    </div>
  );
}
export function OrderPanel({
  id,
  confirmation = false,
  preferred = "cod",
}: {
  id: number;
  confirmation?: boolean;
  preferred?: Choice;
}) {
  const record = useRead("order", { id });
  const payment = useRead("payment", { id }, !!record.data);
  const { en, data, t, busy, mutate, base } = useShop();
  const order = record.data;
  const bill = payment.data;
  const current = order?.orderStatus === "NEW" && bill?.status === "PENDING";
  return (
    <ReadState query={record}>
      {order && (
        <>
          <div className="intro orderIntro">
            <div className="pair">
              {confirmation ? <CheckCircle2 /> : <Package />}
              {t.orderPlaced}
            </div>
            <h2>
              #{order.id} · {stateLabel(order.orderStatus, en)}
            </h2>
            <p>{confirmation ? t.confirmed : t.lab}</p>
          </div>
          <section className="panelBox orderPayment">
            <h2>{t.payment}</h2>
            <ReadState query={payment}>
              {bill && (
                <>
                  <div className="sum">
                    <strong>
                      {bill.method ? stateLabel(bill.method, en) : t.unknown}
                    </strong>
                    <span className="status">
                      {stateLabel(bill.status, en)}
                    </span>
                  </div>
                  {bill.status === "PAID" && bill.method === "TEST" && (
                    <p role="status">{t.paidDemo}</p>
                  )}
                  {bill.status === "REFUNDED" && bill.method === "TEST" && (
                    <p role="status">{t.refundDemo}</p>
                  )}
                  {data?.lab && current && (
                    <>
                      <p>{t.method}</p>
                      <div className="bar">
                        {(["cod", "selectTest"] as const).map((op) => (
                          <button
                            key={op}
                            disabled={busy}
                            className={preferred === op ? "action" : ""}
                            onClick={() => mutate(op, { id })}
                          >
                            {t[op]}
                          </button>
                        ))}
                      </div>
                      {bill.method === "TEST" && (
                        <button
                          disabled={busy}
                          className="action"
                          onClick={() => mutate("confirmTest", { id })}
                        >
                          {t.confirmTest}
                        </button>
                      )}
                    </>
                  )}
                </>
              )}
            </ReadState>
          </section>
          <OrderSummary order={order} />
          <div className="panelBox orderTracking">
            <h2>{t.tracking}</h2>
            <ol className="timeline">
              <li>
                {t.order} #{order.id}
              </li>
              <li>{stateLabel(order.orderStatus, en)}</li>
              {!order.trackingNumber && <li>{t.trackingPending}</li>}
              {order.trackingNumber && (
                <li>
                  {t.tracking} · {order.trackingNumber}
                </li>
              )}
            </ol>
            {order.orderStatus === "NEW" &&
              bill &&
              (bill.status === "PENDING" ||
                (bill.status === "PAID" && bill.method === "TEST")) && (
                <button
                  disabled={busy}
                  onClick={() => {
                    if (confirm(t.confirmAction)) void mutate("cancel", { id });
                  }}
                >
                  {t.cancel}
                </button>
              )}
            <div className="bar">
              <a href={base + "/account/orders"}>{t.orders} ↗</a>
              <a href={base + "/products"}>{t.continue}</a>
            </div>
          </div>
        </>
      )}
    </ReadState>
  );
}
function OrderSummary({ order }: { order: Order }) {
  const { t, money } = useShop();
  return (
    <section className="panelBox orderBreakdown">
      <h2>{t.summary}</h2>
      {order.orderItems.map((line, i) => (
        <div key={i} className="sum">
          <span>
            {line.productName} × {line.quantity}
            <small className="block">{t.articleSubtotal}</small>
          </span>
          <strong>{money(line.price, line.productCurrency)}</strong>
        </div>
      ))}
      {order.coupon && (
        <div className="sum">
          {t.discount} · {order.coupon.code}
          <strong>{money(order.discountAmount, order.currency)}</strong>
        </div>
      )}
      <div className="sum">
        {t.total}
        <strong>{money(order.totalAmount, order.currency)}</strong>
      </div>
      <h3>{t.delivery}</h3>
      <p>{order.address}</p>
      <bdi>
        {order.phone1} {order.phone2}
      </bdi>
    </section>
  );
}
