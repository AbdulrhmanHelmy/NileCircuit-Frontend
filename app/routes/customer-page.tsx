import {
  redirect,
  useLoaderData,
  useRouteError,
  isRouteErrorResponse,
  useLocation,
} from "react-router";
import { privateHeaders } from "../commerce/bridge.server";
import { exists } from "../commerce/vault.server";
import { accountPath, authPages } from "../commerce/contract";
import { ShopScope, Toolbar, useShop, Basket } from "../commerce/client";
import { messages, type Word } from "../commerce/messages";
import { Access } from "../commerce/Access";
import { Dashboard } from "../commerce/Dashboard";
import { Checkout, Outcome } from "../commerce/Checkout";
import { copy } from "../i18n";
import { Globe, LogOut } from "lucide-react";
const sections: Record<string, Word> = {
  login: "login",
  register: "register",
  "verify-email": "verify",
  "forgot-password": "forgotTitle",
  "reset-password": "reset",
  account: "account",
  profile: "profile",
  addresses: "addresses",
  orders: "orders",
  notifications: "notifications",
  security: "security",
  cart: "cart",
  wishlist: "wishlist",
  checkout: "checkout",
  success: "success",
  failure: "failure",
};
export const headers = privateHeaders;
export async function loader({
  request,
  params,
}: {
  request: Request;
  params: Record<string, string | undefined>;
}) {
  const url = new URL(request.url);
  const locale = params.locale;
  const path = url.pathname.split("/").slice(2).join("/").replace(/\/$/, "");
  if ((locale !== "ar" && locale !== "en") || !accountPath(path))
    throw new Response(null, { status: 404, headers: privateHeaders() });
  const auth = authPages.includes(path);
  const en = locale === "en";
  const key = path.split("/").at(-1)!;
  const title = messages(en)[sections[key] || "order"];
  if (!auth) {
    try {
      if (!(await exists(request)))
        return redirect(
          "/" + locale + "/login?next=" + encodeURIComponent(url.pathname),
          { headers: privateHeaders() },
        );
    } catch {
      throw new Response(null, { status: 503, headers: privateHeaders() });
    }
  }
  return { en, path, title, auth };
}
export function meta({ data }: { data?: { title: string } }) {
  return [
    { name: "robots", content: "noindex,nofollow" },
    { name: "description", content: data?.title || "NileCircuit" },
    { title: (data?.title || "NileCircuit") + " · NileCircuit" },
  ];
}
export function ErrorBoundary() {
  const en = useLocation().pathname.startsWith("/en");
  const error = useRouteError();
  const t = messages(en);
  return (
    <main className="wrap nc panelBox">
      <h1>
        {isRouteErrorResponse(error) && error.status === 404
          ? t.missing
          : t.unavailable}
      </h1>
      <button onClick={() => location.reload()}>{t.retry}</button> ·{" "}
      <a href={en ? "/en" : "/ar"}>{t.home}</a>
    </main>
  );
}
export default function Customer() {
  const { en, path, title, auth } = useLoaderData<typeof loader>();
  const base = en ? "/en" : "/ar";
  const c = copy[en ? "en" : "ar"];
  const t = messages(en);
  return (
    <ShopScope en={en} privatePage={!auth} demo={auth}>
      <header>
        <div className="strip">
          <div className="wrap row">
            <span>{c.demo}</span>
            <span dir="ltr">NileCircuit</span>
          </div>
        </div>
        <div className="wrap row mast">
          <a href={base}>
            <img width="166" src={base + ".svg"} alt={c.brand} />
          </a>
          {!auth && <Toolbar />}
          <a
            href={(en ? "/ar" : "/en") + "/" + path}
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
        </div>
      </header>
      {auth ? (
        <Access en={en} path={path} />
      ) : (
        <main className="nc wrap customerArea">
          <div className="trail">
            <a href={base}>{t.home}</a> /{" "}
            <a href={base + "/account"}>{t.account}</a>
          </div>
          <div className="row">
            <h1>{title}</h1>
            <SignOut />
          </div>
          {path === "cart" ? (
            <Basket />
          ) : path === "checkout" ? (
            <CheckoutBoundary />
          ) : path.startsWith("checkout/") ? (
            <Outcome success={path.endsWith("success")} />
          ) : (
            <Dashboard path={path} />
          )}
        </main>
      )}
      <footer>
        <div className="wrap">
          <img src={base + "-light.svg"} width="150" alt={c.brand} />
          <p>{c.demo}</p>
          <a href={base + "/privacy"}>{t.security}</a> ·{" "}
          <a href={base + "/guides"}>{t.shop}</a>
        </div>
      </footer>
    </ShopScope>
  );
}
function CheckoutBoundary() {
  const { data } = useShop();
  return <Checkout key={data?.revision} />;
}
function SignOut() {
  const { mutate, busy, t } = useShop();
  return (
    <button
      className="signOut"
      disabled={busy}
      onClick={() => mutate("logout")}
    >
      <LogOut size={17} />
      {t.logout}
    </button>
  );
}
