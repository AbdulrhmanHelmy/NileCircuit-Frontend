import {
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigation,
  useLoaderData,
  useRevalidator,
} from "react-router";
import {
  LayoutDashboard,
  ChartColumn,
  Package,
  Layers,
  Boxes,
  Truck,
  Users,
  Ticket,
  History,
  Bell,
  Menu,
  ArrowUpRight,
  Store,
} from "lucide-react";
import { workspace } from "../admin/access.server";
import { privateHeaders } from "../commerce/bridge.server";
import type { Report } from "../admin/Report";
import "../admin/workspace.css";
const Analytics = lazy(() => import("../admin/Report"));
export const headers = privateHeaders;
export const meta = () => [
  { title: "NileCircuit · Administration" },
  { name: "robots", content: "noindex,nofollow" },
];
export function loader({
  request,
  params,
}: {
  request: Request;
  params: { locale?: string };
}) {
  if (!["ar", "en"].includes(params.locale || ""))
    throw new Response(null, { status: 404, headers: privateHeaders() });
  return workspace(request);
}
const menu = [
  ["overview", "Overview", "نظرة عامة", LayoutDashboard],
  ["reports", "Commerce", "التقارير", ChartColumn],
  ["products", "Products", "المنتجات", Package],
  ["categories", "Categories", "الفئات", Layers],
  ["inventory", "Inventory", "المخزون", Boxes],
  ["orders", "Orders", "الطلبات", Truck],
  ["customers", "Customers", "العملاء", Users],
  ["coupons", "Coupons", "القسائم", Ticket],
  ["audit", "Audit log", "سجل التدقيق", History],
  ["notifications", "Notifications", "الإشعارات", Bell],
] as const;
const words: Record<string, string> = {
  id: "المعرف",
  name: "الاسم",
  description: "الوصف",
  sku: "رمز المنتج",
  slug: "الرابط المختصر",
  category: "الفئة",
  price: "السعر",
  stock: "المخزون",
  currency: "العملة",
  productCurrency: "عملة المنتج",
  isAvailable: "متاح",
  code: "الرمز",
  discountType: "نوع الخصم",
  discountValue: "قيمة الخصم",
  expiryDate: "تاريخ الانتهاء",
  minOrderValue: "أقل قيمة للطلب",
  maxUsage: "الحد الأقصى",
  usedCount: "مرات الاستخدام",
  username: "الاسم",
  email: "البريد الإلكتروني",
  active: "نشط",
  verified: "موثق",
  orderStatus: "حالة الطلب",
  totalAmount: "الإجمالي",
  trackingNumber: "رقم التتبع",
  orderId: "الطلب",
  status: "الحالة",
  eventType: "الحدث",
  attempts: "المحاولات",
  failureCode: "سبب الفشل",
  action: "الإجراء",
  actorId: "المنفذ",
  resourceType: "المورد",
  resourceId: "رقم المورد",
  occurredAt: "التاريخ",
  stockAfter: "الرصيد بعد الحركة",
  quantityDelta: "التغيير",
  reason: "السبب",
  createdAt: "التاريخ",
  consistent: "متطابق",
  recordedStock: "الرصيد المسجل",
  amount: "القيمة",
  settledAt: "تاريخ التسوية",
  refundedAt: "تاريخ الاسترداد",
  date: "تاريخ الدفع",
  method: "طريقة الدفع",
  orderAmount: "قيمة الطلب",
  paymentAmount: "قيمة الدفع",
  address: "العنوان",
  phone1: "الهاتف",
  phone2: "الهاتف البديل",
  discountAmount: "الخصم",
  productName: "المنتج",
  quantity: "الكمية",
  paymentStatus: "حالة الدفع",
  NEW: "جديد",
  PROCESSING: "قيد التجهيز",
  SHIPPED: "تم الشحن",
  DELIVERED: "تم التسليم",
  CANCELED: "ملغي",
  RETURNED: "مرتجع",
  DEAD: "فشل نهائي",
  PAID: "مدفوع",
  PENDING: "معلق",
  REFUNDED: "مسترد",
  FAILED: "فشل",
  PERCENTAGE: "نسبة مئوية",
  FIXED: "قيمة ثابتة",
  CASH_ON_DELIVERY: "الدفع عند الاستلام",
  TEST: "تجريبي",
};
type Row = Record<string, unknown>;
type View = {
  status?: number;
  locale: string;
  section: string;
  item?: number;
  productCount?: number;
  create: boolean;
  lab: boolean;
  cloud: boolean;
  page: number;
  term: string;
  sort: string;
  from: string;
  to: string;
  signals?: {
    low: number;
    failed: number;
    latest: { id: number; orderStatus: string }[];
  };
  report?: Report;
  list?: { items: Row[]; totalPages: number; totalElements: number };
  record?: Row;
  payment?: Row;
  reconciliation?: Row;
  categories?: { items: Row[] };
};
const columns: Record<string, string[]> = {
  products: ["id", "name", "sku", "price", "stock", "isAvailable"],
  categories: ["id", "name", "description"],
  inventory: ["id", "name", "stock", "isAvailable"],
  orders: ["id", "orderStatus", "totalAmount", "trackingNumber"],
  customers: ["id", "username", "email", "verified", "active"],
  coupons: [
    "code",
    "discountType",
    "discountValue",
    "expiryDate",
    "usedCount",
    "maxUsage",
  ],
  audit: ["occurredAt", "actorId", "action", "resourceType", "resourceId"],
  notifications: [
    "id",
    "orderId",
    "eventType",
    "status",
    "attempts",
    "failureCode",
  ],
};
const fields: Record<string, string[]> = {
  products: [
    "name",
    "sku",
    "slug",
    "price",
    "currency",
    "stock",
    "description",
  ],
  categories: ["name", "description"],
  coupons: [
    "code",
    "discountType",
    "discountValue",
    "expiryDate",
    "minOrderValue",
    "maxUsage",
  ],
};
const numeric = [
  "stock",
  "price",
  "discountValue",
  "minOrderValue",
  "maxUsage",
];
export default function Admin() {
  const data = useLoaderData() as View;
  const location = useLocation();
  const ar = location.pathname.startsWith("/ar/");
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const lang = ar ? "ar" : "en";
  if (data.status)
    return (
      <main className="ncBlocked">
        <img width="48" src="/symbol.svg" alt="NileCircuit" />
        <h1>
          {data.status === 401
            ? t("Sign in to continue", "سجّل الدخول للمتابعة")
            : data.status === 403
              ? t("Administrator access required", "يلزم حساب مسؤول")
              : t("Unable to open this page", "تعذر فتح الصفحة")}{" "}
          · {data.status}
        </h1>
        <a
          href={
            "/" + lang + "/login?next=" + encodeURIComponent(location.pathname)
          }
        >
          {t("Sign in", "تسجيل الدخول")}
        </a>{" "}
        ·{" "}
        <a href={location.pathname + location.search}>
          {t("Try again", "إعادة المحاولة")}
        </a>
      </main>
    );
  return (
    <Workspace key={location.pathname + location.search} data={data} ar={ar} />
  );
}
function Workspace({ data, ar }: { data: View; ar: boolean }) {
  const {
    section,
    item,
    create,
    page,
    record = {},
    report,
    list,
    payment = {},
    reconciliation,
  } = data;
  const base = "/" + data.locale + "/admin";
  const here = section === "overview" ? base : base + "/" + section;
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const label = (key: string) =>
    ar && words[key]
      ? words[key]
      : key
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replaceAll("_", " ")
          .replace(/^./, (c) => c.toUpperCase());
  const heading = menu.find((row) => row[0] === section)?.[ar ? 2 : 1];
  const location = useLocation();
  const revalidator = useRevalidator();
  const navigation = useNavigation();
  const [fold, setFold] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortKey, sortBy] = useState("");
  const [reverse, flip] = useState(false);
  const [dense, compact] = useState(false);
  const [cards, toggleCards] = useState(true);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const guard = useRef(false);
  const dirty = useRef(false);
  const [preview, setPreview] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  useEffect(
    () => () => {
      window.onbeforeunload = null;
    },
    [],
  );
  const confirm = t("Confirm this change?", "هل تريد تأكيد التغيير؟");
  function mark(value: boolean) {
    dirty.current = value;
    window.onbeforeunload = value
      ? (event) => {
          event.preventDefault();
          event.returnValue = true;
        }
      : null;
  }
  async function run(op: string, input: Row, back = false, form?: FormData) {
    if (
      guard.current ||
      !window.confirm(
        (op.startsWith("delete") || op === "removeImage"
          ? t("Delete this record permanently?", "حذف هذا السجل نهائيًا؟")
          : confirm) +
          " #" +
          String(input.id || item || heading),
      )
    )
      return;
    guard.current = true;
    setPending(true);
    setNotice("");
    try {
      const response = await fetch("/admin-action", {
        method: "POST",
        credentials: "same-origin",
        redirect: "error",
        headers: {
          "X-NC-Action": "1",
          ...(!form ? { "Content-Type": "application/json" } : {}),
        },
        body: form || JSON.stringify({ op, input }),
      });
      if (!response.ok) {
        setNotice(
          (
            {
              400: t(
                "Check the field values and required formats.",
                "راجع القيم وصيغ الحقول.",
              ),
              401: t(
                "Session expired. Sign in again.",
                "انتهت الجلسة، سجل الدخول مجددًا.",
              ),
              403: t("Action restricted", "الإجراء محظور"),
              409: t(
                "Conflict. Refresh and check references or stock.",
                "تعارض، حدّث الصفحة وتحقق من المخزون والارتباطات.",
              ),
              413: t("File too large", "الملف كبير جدًا"),
              429: t("Too many attempts. Try later.", "حاول لاحقًا."),
            } as Record<number, string>
          )[response.status] ||
            t("Request failed", "تعذر تنفيذ الطلب") + " · " + response.status,
        );
        return;
      }
      mark(false);
      if (back) {
        window.location.assign(here + "?saved=1");
        return;
      }
      setNotice(t("Changes saved", "تم حفظ التعديلات"));
      await revalidator.revalidate();
    } catch {
      setNotice(
        t(
          "Check your connection and refresh before retrying.",
          "تحقق من الاتصال وحدّث الصفحة قبل المحاولة مجددًا.",
        ),
      );
    } finally {
      guard.current = false;
      setPending(false);
    }
  }
  function edit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Row = {};
    for (const key of fields[section])
      body[key] = numeric.includes(key) ? Number(form.get(key)) : form.get(key);
    if (section === "products") {
      const group = data.categories?.items.find(
        (c) => String(c.id) === form.get("category"),
      );
      if (!group) return;
      body.categoryDto = { name: group.name, description: group.description };
      body.isAvailable = form.has("isAvailable");
    }
    void run(section, { id: item, body }, true);
  }
  function display(row: Row, key: string) {
    const value = row[key];
    if (value == null) return "—";
    if (
      ["occurredAt", "createdAt", "settledAt", "refundedAt", "date"].includes(
        key,
      ) &&
      typeof value === "string" &&
      Number.isFinite(Date.parse(value))
    )
      return new Date(value).toLocaleString(ar ? "ar-EG" : "en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    if (typeof value === "boolean")
      return value ? t("Yes", "نعم") : t("No", "لا");
    if (
      typeof value === "number" &&
      [
        "price",
        "totalAmount",
        "amount",
        "discountAmount",
        "orderAmount",
        "paymentAmount",
      ].includes(key)
    )
      return value.toLocaleString(ar ? "ar-EG" : "en-EG", {
        style: "currency",
        currency: String(
          row.currency || row.productCurrency || record.currency || "EGP",
        ),
      });
    if (key === "name" && section === "products")
      return (
        <span className="ncProduct">
          {String(row.sku).match(/^NC4-1[01][0-9]{2}$/) && data.lab && (
            <img
              alt=""
              width="40"
              src={"/studio/" + String(row.sku).toLowerCase() + "-front.webp"}
            />
          )}
          {String(value)}
        </span>
      );
    if (["status", "orderStatus", "active", "isAvailable"].includes(key))
      return (
        <span className="ncStatus" data-value={String(value)}>
          {typeof value === "string" ? label(value) : String(value)}
        </span>
      );
    return typeof value === "string" && words[value]
      ? label(value)
      : String(value);
  }
  function details(row: Row, keys: string[]) {
    return (
      <dl>
        {keys.map((key) => (
          <div key={key}>
            <dt>{label(key)}</dt>
            <dd>{display(row, key)}</dd>
          </div>
        ))}
      </dl>
    );
  }
  const next = (
    {
      NEW: "PROCESSING",
      PROCESSING: "SHIPPED",
      SHIPPED: "DELIVERED",
    } as Record<string, string>
  )[String(record.orderStatus)];
  const cod = payment.method === "CASH_ON_DELIVERY";
  const ready =
    payment.status === "PAID" ||
    (cod && payment.status === "PENDING" && next !== "DELIVERED");
  const keys =
    section === "orders" && item
      ? columns.audit
      : section === "inventory" && item
        ? ["createdAt", "quantityDelta", "stockAfter", "reason"]
        : columns[section];
  const visible =
    list?.items.filter(
      (row) =>
        !filter ||
        keys.some((k) =>
          String(row[k] ?? "")
            .toLowerCase()
            .includes(filter.toLowerCase()),
        ),
    ) ?? [];
  if (sortKey) {
    const collator = new Intl.Collator(data.locale, {
      numeric: true,
      sensitivity: "base",
    });
    visible.sort(
      (left, right) =>
        collator.compare(
          String(left[sortKey] ?? ""),
          String(right[sortKey] ?? ""),
        ) * (reverse ? -1 : 1),
    );
  }
  const formatNumber = (value: number) =>
    value.toLocaleString(ar ? "ar-EG" : "en-EG");
  const Icon = menu.find((row) => row[0] === section)?.[3] || LayoutDashboard;
  function pageHref(n: number) {
    const query = new URLSearchParams(location.search);
    query.set("page", String(n));
    return "?" + query;
  }
  const saved = new URLSearchParams(location.search).has("saved");
  return (
    <div
      className={"ncAdmin" + (fold ? " fold" : "")}
      onClickCapture={(e) => {
        if (dirty.current && (e.target as HTMLElement).closest("a")) {
          if (
            !window.confirm(t("Discard unsaved edits?", "تجاهل التعديلات؟"))
          ) {
            e.preventDefault();
            e.stopPropagation();
          } else mark(false);
        }
      }}
    >
      <aside>
        <a className="ncLogo" href={base}>
          <img width="34" alt="" src="/symbol.svg" />
          NileCircuit
        </a>
        <nav aria-label={t("Administration", "الإدارة")}>
          {menu.map(([path, en, arabic, Icon]) => (
            <NavLink
              onClick={() => setFold(false)}
              key={path}
              to={path === "overview" ? base : base + "/" + path}
              end={path === "overview"}
            >
              <Icon size={19} />
              {t(en, arabic)}
            </NavLink>
          ))}
        </nav>
        <a href={"/" + data.locale}>
          <Store size={18} />
          {t("Storefront", "المتجر")}
        </a>
      </aside>
      <div className="ncWork">
        <header>
          <button
            type="button"
            aria-label={t("Toggle navigation", "القائمة")}
            aria-expanded={fold}
            onClick={() => setFold(!fold)}
          >
            <Menu size={21} />
          </button>
          <Link to={base}>{t("Administration", "الإدارة")}</Link> /{" "}
          <Link to={here}>{heading}</Link>
          {item && " / #" + item}
          <a
            className="ncLang"
            href={
              (ar ? "/en" : "/ar") +
              location.pathname.slice(3) +
              location.search
            }
          >
            {ar ? "English" : "العربية"}
          </a>
          <button
            aria-label={t("Sign out", "تسجيل الخروج")}
            onClick={async () => {
              if (!window.confirm(t("Sign out?", "تسجيل الخروج؟"))) return;
              const result = await fetch("/customer", {
                method: "POST",
                headers: {
                  "X-NC-Action": "1",
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ op: "logout", input: {} }),
              });
              if (result.ok || result.status === 401) {
                mark(false);
                window.location.replace("/" + data.locale + "/login");
              } else setNotice(t("Sign out failed", "تعذر تسجيل الخروج"));
            }}
          >
            {t("Exit", "خروج")}
          </button>
        </header>
        <main data-workspace={section}>
          <div className="ncContext">
            <Icon size={21} />
            <span>{t("Administration", "الإدارة")}</span> / {heading}
            {item && <bdi>#{item}</bdi>}
          </div>
          <div className="ncLine">
            <h1>
              {create ? t("New record", "إضافة سجل") : heading}{" "}
              {item && "#" + item}
            </h1>
            {fields[section] && !item && !create && (
              <Link className="ncPrimary" to={here + "/new"}>
                ＋ {t("Create", "إضافة")}
              </Link>
            )}
            {(item || create) && (
              <Link to={here + "?page=" + page}>
                {t("Back to list", "العودة للقائمة")}
              </Link>
            )}
          </div>
          {(pending || notice || saved) && (
            <p role="status">
              {pending
                ? t("Saving…", "جارٍ الحفظ…")
                : notice || t("Saved", "تم الحفظ")}
            </p>
          )}
          {navigation.state === "loading" && (
            <div className="ncLoading" role="progressbar" />
          )}
          {data.signals && (
            <div className="ncAlerts">
              <section className="ncJump">
                <h2>{t("Store operations", "عمليات المتجر")}</h2>
                <div>
                  {menu.slice(2, 6).map(([url, en, arabic, Icon]) => (
                    <Link key={url} to={base + "/" + url}>
                      <Icon size={22} />
                      {t(en, arabic)}
                      <ArrowUpRight size={15} />
                    </Link>
                  ))}
                </div>
              </section>
              <Link to={base + "/inventory"}>
                <span>
                  {t("Products with ≤ 5 units", "منتجات مخزونها ٥ أو أقل")}
                </span>
                <strong>{data.signals.low}</strong>
              </Link>
              <Link to={base + "/notifications?status=DEAD"}>
                <span>{t("Failed notifications", "إشعارات متعثرة")}</span>
                <strong>{data.signals.failed}</strong>
              </Link>
              <section>
                <b>{t("Latest order IDs", "أحدث أرقام الطلبات")}</b>
                <div>
                  {data.signals.latest.map((row) => (
                    <Link key={row.id} to={base + "/orders/" + row.id}>
                      #{row.id} · {label(row.orderStatus)}
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          )}
          {report && (
            <>
              <form className="ncFilters dateBand">
                <label>
                  {t("From", "من")}
                  <input
                    type="date"
                    name="from"
                    defaultValue={data.from}
                    required
                  />
                </label>
                <label>
                  {t("To", "إلى")}
                  <input
                    type="date"
                    name="to"
                    defaultValue={data.to}
                    required
                  />
                </label>
                <button>{t("Apply", "تطبيق")}</button>
              </form>
              <Suspense fallback={<div className="ncLoading" />}>
                <Analytics report={report} ar={ar} />
              </Suspense>
            </>
          )}
          {section === "products" && !item && !create && (
            <form className="ncFilters ncProductFilters">
              <input
                type="search"
                name="term"
                maxLength={100}
                defaultValue={data.term}
                placeholder={t("Product search", "بحث عن منتج")}
                aria-label={t("Search", "بحث")}
              />
              <select
                aria-label={t("Sort", "ترتيب")}
                name="sort"
                defaultValue={data.sort}
              >
                {["id", "name", "price", "price-desc"].map((v) => (
                  <option key={v} value={v}>
                    {v === "price-desc"
                      ? t("Highest price", "الأغلى")
                      : label(v)}
                  </option>
                ))}
              </select>
              <button>{t("Search", "بحث")}</button>
            </form>
          )}
          {section === "inventory" && !item && (
            <form className="ncFilters inventoryFilters">
              <div className="stockPresets">
                {[0, 5, 10].map((value) => (
                  <Link
                    key={value}
                    to={here + "?threshold=" + value}
                    aria-current={
                      Number(
                        new URLSearchParams(location.search).get("threshold") ??
                          5,
                      ) === value
                        ? "page"
                        : undefined
                    }
                  >
                    {value
                      ? t("Up to ", "حتى ") + formatNumber(value)
                      : t("Out of stock", "نفد المخزون")}
                  </Link>
                ))}
              </div>
              <label>
                {t("Stock at or below", "المخزون أقل من أو يساوي")}
                <input
                  type="number"
                  min="0"
                  max="1000000"
                  name="threshold"
                  defaultValue={
                    new URLSearchParams(location.search).get("threshold") || 5
                  }
                />
              </label>
              <button>{t("Filter", "تصفية")}</button>
            </form>
          )}
          {(item || create) && fields[section] && (
            <form
              onInput={() => mark(true)}
              onSubmit={edit}
              className="ncPanel ncEdit"
            >
              {data.productCount != null && (
                <p>
                  {t("Products assigned", "المنتجات المرتبطة")} ·{" "}
                  {data.productCount}
                </p>
              )}
              <div className="fieldBanner">
                <Icon />
                {heading}
                <strong>{item ? "#" + item : t("Create", "إضافة")}</strong>
              </div>
              {section === "products" && item && (
                <div className="editOverview">
                  <div>
                    <small>{label("sku")}</small>
                    <bdi>{String(record.sku || "—")}</bdi>
                  </div>
                  <div>
                    <small>{label("stock")}</small>
                    {display(record, "stock")}
                  </div>
                  <a href="#media">{t("Manage images", "إدارة الصور")} ↓</a>
                </div>
              )}
              {fields[section].map((k) => (
                <label key={k}>
                  {label(k)}
                  {k === "discountType" ? (
                    <select
                      name={k}
                      defaultValue={String(record[k] || "FIXED")}
                    >
                      {["FIXED", "PERCENTAGE"].map((v) => (
                        <option value={v} key={v}>
                          {label(v)}
                        </option>
                      ))}
                    </select>
                  ) : k === "description" ? (
                    <textarea
                      name={k}
                      maxLength={255}
                      defaultValue={String(record[k] ?? "")}
                    />
                  ) : (
                    <input
                      name={k}
                      required
                      type={
                        numeric.includes(k)
                          ? "number"
                          : k === "expiryDate"
                            ? "date"
                            : "text"
                      }
                      min={
                        k === "maxUsage" ? 1 : k === "discountValue" ? 0.01 : 0
                      }
                      step={
                        ["price", "minOrderValue", "discountValue"].includes(k)
                          ? ".01"
                          : "1"
                      }
                      maxLength={
                        k === "sku" || k === "code"
                          ? 64
                          : k === "slug"
                            ? 120
                            : k === "currency"
                              ? 3
                              : 255
                      }
                      defaultValue={String(
                        record[k] ?? (k === "currency" ? "EGP" : ""),
                      )}
                    />
                  )}
                </label>
              ))}
              {section === "products" && (
                <>
                  <label>
                    {label("category")}
                    <select
                      required
                      name="category"
                      defaultValue={String((record.category as Row)?.id || "")}
                    >
                      <option value="">—</option>
                      {data.categories?.items.map((c) => (
                        <option key={String(c.id)} value={String(c.id)}>
                          {String(c.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      name="isAvailable"
                      type="checkbox"
                      defaultChecked={Boolean(record.isAvailable ?? true)}
                    />
                    {label("isAvailable")}
                  </label>
                </>
              )}
              <div className="ncLine">
                <button className="ncPrimary" disabled={pending}>
                  {t("Save changes", "حفظ التغييرات")}
                </button>
                {item && section !== "coupons" && (
                  <button
                    className="ncDanger"
                    disabled={
                      pending ||
                      Boolean(data.productCount) ||
                      (section === "products" &&
                        !data.cloud &&
                        Boolean((record.images as Row[])?.length))
                    }
                    type="button"
                    onClick={() =>
                      run(
                        section === "products"
                          ? "deleteProduct"
                          : "deleteCategory",
                        { id: item },
                        true,
                      )
                    }
                  >
                    {t("Delete", "حذف")}
                  </button>
                )}
              </div>
            </form>
          )}
          {item && section === "products" && (
            <section className="ncPanel ncMedia" id="media">
              <h2>{t("Product images", "صور المنتج")}</h2>
              <Link to={base + "/inventory/" + item}>
                {t("Stock history", "حركة المخزون")}
              </Link>
              {data.lab &&
                /^NC4-(10\d\d|11[01]\d)$/.test(String(record.sku)) && (
                  <div className="ncLine">
                    {["front", "side"].map((view) => (
                      <img
                        width="124"
                        key={view}
                        src={
                          "/studio/" +
                          String(record.sku).toLowerCase() +
                          "-" +
                          view +
                          ".webp"
                        }
                        alt={String(record.name) + " " + view}
                      />
                    ))}
                  </div>
                )}
              {((record.images as Row[]) || []).map((img) => (
                <div key={String(img.id)}>
                  <img
                    width={110}
                    referrerPolicy="no-referrer"
                    src={String(img.url)}
                    alt={String(record.name)}
                  />
                  <button
                    disabled={pending || !data.cloud}
                    onClick={() =>
                      run("removeImage", { id: item, imageId: img.id })
                    }
                  >
                    {t("Remove", "إزالة")}
                  </button>
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void run("upload", {}, false, new FormData(e.currentTarget));
                }}
              >
                <input type="hidden" name="id" value={item} />
                <label>
                  {t(
                    "Drop or select a JPEG or PNG, up to 5 MiB",
                    "اسحب أو اختر صورة حتى ٥ ميجابايت",
                  )}
                  <input
                    type="file"
                    required
                    name="image"
                    accept="image/png,image/jpeg"
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      const ok =
                        file &&
                        file.size > 0 &&
                        file.size <= 5242880 &&
                        ["image/jpeg", "image/png"].includes(file.type);
                      e.target.setCustomValidity(
                        ok
                          ? ""
                          : t("Check size and type", "تحقق من الحجم والنوع"),
                      );
                      setPreview(ok ? URL.createObjectURL(file) : "");
                      mark(Boolean(ok));
                    }}
                  />
                </label>
                {preview && (
                  <img width={140} src={preview} alt={t("Preview", "معاينة")} />
                )}
                <button disabled={pending || !data.cloud}>
                  {t("Upload", "رفع")}
                </button>
                {!data.cloud &&
                  t("External writes disabled", "الرفع الخارجي معطل")}
              </form>
            </section>
          )}
          {item && section === "customers" && (
            <section className="ncPanel ncPerson">
              <div className="ncAvatar" aria-hidden="true">
                {String(record.username || "").slice(0, 1)}
              </div>
              {details(record, columns.customers)}
              <button
                disabled={pending}
                onClick={() =>
                  run("active", { id: item, active: !record.active })
                }
              >
                {record.active
                  ? t("Deactivate", "تعطيل")
                  : t("Activate", "تفعيل")}
              </button>
            </section>
          )}
          {item && section === "orders" && (
            <section className="ncPanel ncInvoice">
              <div className="orderTitle">
                <div>
                  <small>
                    {t("Order", "طلب")} #{item}
                  </small>
                  <b>{display(record, "totalAmount")}</b>
                </div>
                <div>
                  <small>{t("Payment", "الدفع")}</small>
                  {display(payment, "status")}
                </div>
                <div>
                  <small>{label("trackingNumber")}</small>
                  <bdi>{String(record.trackingNumber || "—")}</bdi>
                </div>
              </div>
              <div className="ncSectionHeading">
                <Truck size={21} />
                {label("orderStatus")}
                {display(record, "orderStatus")}
              </div>
              {details(record, [
                "orderStatus",
                "totalAmount",
                "discountAmount",
                "trackingNumber",
                "address",
                "phone1",
                "phone2",
              ])}
              <h2>
                {t("Items", "المنتجات")} ·{" "}
                {formatNumber((record.orderItems as Row[]).length)}
              </h2>
              {(record.orderItems as Row[]).map((line) => (
                <div key={String(line.id)}>
                  {details(line, [
                    "productName",
                    "quantity",
                    "price",
                    "productCurrency",
                  ])}
                </div>
              ))}
              <h2>{t("Payment", "الدفع")}</h2>
              {details(payment, [
                "method",
                "status",
                "amount",
                "date",
                "settledAt",
                "refundedAt",
              ])}
              {ready && next && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void run("transition", {
                      id: item,
                      status: next,
                      trackingNumber:
                        new FormData(e.currentTarget).get("trackingNumber") ||
                        undefined,
                    });
                  }}
                >
                  {next === "SHIPPED" && (
                    <label>
                      {label("trackingNumber")}
                      <input name="trackingNumber" required maxLength={100} />
                    </label>
                  )}
                  <button disabled={pending}>{label(next)}</button>
                </form>
              )}
              {data.lab &&
                cod &&
                payment.status === "PENDING" &&
                record.orderStatus === "SHIPPED" && (
                  <button
                    disabled={pending}
                    onClick={() => run("collect", { id: item })}
                  >
                    {t("Confirm cash collection", "تأكيد استلام النقد")}
                  </button>
                )}
              {data.lab &&
                record.orderStatus === "DELIVERED" &&
                payment.status === "PAID" &&
                ["TEST", "CASH_ON_DELIVERY"].includes(
                  String(payment.method),
                ) && (
                  <button
                    disabled={pending}
                    onClick={() =>
                      run("returnOrder", { id: item, cashRefundConfirmed: cod })
                    }
                  >
                    {cod
                      ? t(
                          "Confirm cash refunded and return",
                          "تأكيد رد النقد والإرجاع",
                        )
                      : t(
                          "Return and refund test payment",
                          "إرجاع ورد الدفع التجريبي",
                        )}
                  </button>
                )}
            </section>
          )}
          {reconciliation && (
            <section className="ncPanel">
              <h2>{t("Reconciliation", "المطابقة")}</h2>
              {details(
                reconciliation,
                section === "inventory"
                  ? ["stock", "recordedStock", "consistent"]
                  : [
                      "orderAmount",
                      "paymentAmount",
                      "paymentStatus",
                      "consistent",
                    ],
              )}
            </section>
          )}
          {list && (
            <section
              className="ncPanel ncRecords"
              data-density={dense ? "small" : "regular"}
              data-layout={cards ? "cards" : "table"}
            >
              <div className="ncRecordTools">
                <div>
                  <b>{formatNumber(list.totalElements)}</b>{" "}
                  {t("records", "سجل")}{" "}
                  <span>
                    {" "}
                    · {t("Page", "صفحة")} {formatNumber(page + 1)} /{" "}
                    {formatNumber(Math.max(list.totalPages, 1))}
                  </span>
                </div>
                <button
                  type="button"
                  className="densitySwitch"
                  aria-pressed={dense}
                  onClick={() => compact(!dense)}
                >
                  {t("Compact rows", "صفوف مضغوطة")}
                </button>
                <button
                  type="button"
                  className="layoutSwitch"
                  aria-pressed={cards}
                  onClick={() => toggleCards(!cards)}
                >
                  {cards
                    ? t("Table view", "عرض الجدول")
                    : t("Card view", "عرض البطاقات")}
                </button>
              </div>
              {section === "orders" && item && (
                <h2>{t("Order audit history", "سجل تدقيق الطلب")}</h2>
              )}
              {section === "notifications" && (
                <form className="ncFilters">
                  <label>
                    {label("status")}
                    <select
                      name="status"
                      defaultValue={
                        new URLSearchParams(location.search).get("status") || ""
                      }
                    >
                      <option value="">{t("All", "الكل")}</option>
                      {["DEAD", "PENDING", "PROCESSING", "DELIVERED"].map(
                        (s) => (
                          <option key={s} value={s}>
                            {label(s)}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <button>{t("Filter", "تصفية")}</button>
                </form>
              )}
              {section !== "products" && (
                <label className="ncSearch">
                  {t("Search this page", "بحث في هذه الصفحة")}
                  <input
                    type="search"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                </label>
              )}
              {cards && (
                <label className="mobileSort">
                  {t("Sort this page", "ترتيب هذه الصفحة")}
                  <select
                    value={sortKey}
                    onChange={(event) => {
                      sortBy(event.target.value);
                      flip(false);
                    }}
                  >
                    <option value="">—</option>
                    {keys.map((key) => (
                      <option key={key} value={key}>
                        {label(key)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!sortKey}
                    aria-label={t("Reverse order", "عكس الترتيب")}
                    onClick={() => flip(!reverse)}
                  >
                    {reverse ? "↓" : "↑"}
                  </button>
                </label>
              )}
              <div
                className="ncTable"
                tabIndex={0}
                role="region"
                aria-label={heading}
              >
                <table aria-label={heading}>
                  <thead>
                    <tr>
                      {keys.map((k) => (
                        <th
                          key={k}
                          scope="col"
                          aria-sort={
                            sortKey === k
                              ? reverse
                                ? "descending"
                                : "ascending"
                              : undefined
                          }
                        >
                          <button
                            type="button"
                            className="ncSort"
                            title={t("Sort this page", "ترتيب هذه الصفحة")}
                            onClick={() => {
                              flip(sortKey === k && !reverse);
                              sortBy(k);
                            }}
                          >
                            {label(k)}{" "}
                            <span aria-hidden="true">
                              {sortKey === k ? (reverse ? "↓" : "↑") : "↕"}
                            </span>
                          </button>
                        </th>
                      ))}
                      {!item && section !== "audit" && (
                        <th>{t("Action", "إجراء")}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((row) => (
                      <tr
                        key={String(
                          row.id ?? row.code ?? row.occurredAt ?? row.sku,
                        )}
                      >
                        {keys.map((k) => (
                          <td key={k} data-field={k} data-label={label(k)}>
                            {k === "stock" && typeof row[k] === "number" ? (
                              <div className="stockCell">
                                <b>{String(row[k])}</b>
                                <span data-low={row[k] <= 5} />
                              </div>
                            ) : (
                              display(row, k)
                            )}
                          </td>
                        ))}
                        {!item && section !== "audit" && (
                          <td data-label={t("Action", "إجراء")}>
                            {section === "notifications" ? (
                              row.status === "DEAD" && (
                                <button
                                  disabled={pending}
                                  onClick={() => run("retry", { id: row.id })}
                                >
                                  {t("Retry", "إعادة المحاولة")}
                                </button>
                              )
                            ) : (
                              <Link to={here + "/" + row.id + "?page=" + page}>
                                {t("Open", "فتح")} <ArrowUpRight size={14} />
                              </Link>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!visible.length && (
                <p>{t("No matching records", "لا توجد نتائج")}</p>
              )}
              <div className="ncLine">
                {page > 0 && (
                  <Link to={pageHref(page - 1)}>{t("Previous", "السابق")}</Link>
                )}
                <span>
                  {page + 1} / {Math.max(list.totalPages, 1)} ·{" "}
                  {list.totalElements}
                </span>
                {page + 1 < list.totalPages && (
                  <Link to={pageHref(page + 1)}>{t("Next", "التالي")}</Link>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
