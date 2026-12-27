import { useSyncExternalStore } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";
export type Report = {
  orders: { status: string; count: number }[];
  payments: {
    date: string;
    currency: string;
    method: string;
    settled: number;
    refunded: number;
    net: number;
  }[];
  topProducts: {
    productId: number;
    currency: string;
    units: number;
    grossLineValue: number;
  }[];
};
function subscribe(listener: () => void) {
  const preference = matchMedia("(prefers-reduced-motion:no-preference)");
  preference.addEventListener("change", listener);
  return () => preference.removeEventListener("change", listener);
}
export default function Analytics({
  report,
  ar,
}: {
  report: Report;
  ar: boolean;
}) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const motion = useSyncExternalStore(
    subscribe,
    () => matchMedia("(prefers-reduced-motion:no-preference)").matches,
    () => false,
  );
  const total = report.orders.reduce((sum, row) => sum + row.count, 0);
  const groups = new Map<string, Report["payments"]>();
  for (const row of report.payments) {
    const key = row.currency + " · " + row.method;
    const entries = groups.get(key) || [];
    entries.push(row);
    groups.set(key, entries);
  }
  const money = (n: number, currency: string) =>
    n.toLocaleString(ar ? "ar-EG" : "en-EG", { style: "currency", currency });
  return (
    <>
      <section className="ncPanel ncDistribution">
        <div className="ncCounter">
          <small>{t("Orders", "الطلبات")}</small>
          <strong>{total.toLocaleString(ar ? "ar-EG" : "en-EG")}</strong>
        </div>
        <div>
          <h2>
            {t("Order distribution", "توزيع الطلبات")} · {total}
          </h2>
          {report.orders.map((row) => (
            <div key={row.status} className="ncBar">
              <span>
                {ar
                  ? (
                      {
                        NEW: "جديد",
                        PROCESSING: "قيد التجهيز",
                        SHIPPED: "تم الشحن",
                        DELIVERED: "تم التسليم",
                        CANCELED: "ملغي",
                        RETURNED: "مرتجع",
                      } as Record<string, string>
                    )[row.status] || row.status
                  : row.status}
              </span>
              <progress
                aria-label={row.status}
                value={row.count}
                max={Math.max(total, 1)}
              />
              <b>{row.count.toLocaleString(ar ? "ar-EG" : "en-EG")}</b>
              <small dir="auto">
                {(total ? row.count / total : 0).toLocaleString(
                  ar ? "ar-EG" : "en-EG",
                  { style: "percent", maximumFractionDigits: 1 },
                )}
              </small>
            </div>
          ))}
          {!total &&
            t("No orders in this period", "لا توجد طلبات في هذه الفترة")}
        </div>
      </section>
      {!groups.size && (
        <p>{t("No recorded settlements", "لا توجد تسويات مسجلة")}</p>
      )}
      {Array.from(groups, ([title, rows]) => {
        const currency = rows[0].currency;
        const metrics = ["settled", "refunded", "net"] as const;
        const names = {
          settled: t("Settled", "المحصل"),
          refunded: t("Refunded", "المسترد"),
          net: t("Net", "الصافي"),
        };
        return (
          <section className="ncPanel" key={title}>
            <h2>
              {title.includes("TEST")
                ? t("Simulated payments", "مدفوعات تجريبية")
                : title.includes("CASH_ON_DELIVERY")
                  ? t("Cash collections", "التحصيل النقدي")
                  : t("Payment activity", "حركة المدفوعات")}{" "}
              · {title}
            </h2>
            <div className="ncFigures">
              {metrics.map((key) => (
                <div key={key}>
                  {names[key]}
                  <strong>
                    {money(
                      rows.reduce((sum, r) => sum + r[key], 0),
                      currency,
                    )}
                  </strong>
                </div>
              ))}
            </div>
            <div dir="ltr" style={{ height: 215 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows}>
                  <CartesianGrid vertical={false} stroke="#e7ebf0" />
                  <XAxis dataKey="date" />
                  <YAxis
                    width={80}
                    tickFormatter={(v) =>
                      Number(v).toLocaleString("en", { notation: "compact" })
                    }
                  />
                  <Tooltip />
                  <Bar
                    isAnimationActive={motion}
                    animationDuration={540}
                    animationEasing="ease-out"
                    dataKey="settled"
                    name={names.settled}
                    fill="#08786b"
                    maxBarSize={64}
                  />
                  <Bar
                    isAnimationActive={motion}
                    animationDuration={540}
                    animationBegin={90}
                    animationEasing="ease-out"
                    dataKey="refunded"
                    name={names.refunded}
                    fill="#ac6112"
                    maxBarSize={64}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <details>
              <summary>{t("Daily breakdown", "التفاصيل اليومية")}</summary>
              {rows.map((r) => (
                <p key={r.date}>
                  {r.date} · {names.settled} {money(r.settled, currency)} ·{" "}
                  {names.refunded} {money(r.refunded, currency)}
                </p>
              ))}
            </details>
          </section>
        );
      })}
      <section className="ncPanel">
        <h2>{t("Top products by units", "المنتجات الأكثر مبيعًا بالوحدات")}</h2>
        {report.topProducts.map((p) => (
          <p className="rankRow" key={p.productId + p.currency}>
            <a href={(ar ? "/ar" : "/en") + "/admin/products/" + p.productId}>
              {t("Product", "منتج")} #{p.productId}
            </a>{" "}
            · {p.units} {t("units", "وحدة")} ·{" "}
            {t("Gross line value", "إجمالي قيمة البنود")}{" "}
            {money(p.grossLineValue, p.currency)}
          </p>
        ))}
      </section>
    </>
  );
}
