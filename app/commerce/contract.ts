import { z } from "zod";
const id = z
  .union([z.number(), z.string().regex(/^[1-9]\d*$/)])
  .transform(Number)
  .pipe(z.number().int().positive().max(Number.MAX_SAFE_INTEGER));
const email = z.string().trim().email().max(254);
const token = z.string().regex(/^[\w-]{43}$/);
const password = z
  .string()
  .max(72)
  .refine((p) => !!p.trim() && new TextEncoder().encode(p).length <= 72);
const strong = password.refine((p) => p.length >= 12);
const phone = z
  .string()
  .trim()
  .regex(/^[+0-9][0-9 ()-]{4,29}$/);
const address = z.string().trim().min(1).max(255);
const product = z.object({ productId: id });
const quantity = product.extend({
  quantity: id.refine((n) => n <= 2147483647),
});
const identity = z.object({ id });
const empty = z.object({});
const addressFields = z.object({
  label: z.string().trim().min(1).max(80),
  address,
  phone,
});
const username = z.string().trim().min(1);
const code = z.string().trim().min(1).max(64);
export const actions = {
  login: z.object({ email, password }),
  register: z.object({ username: username.max(100), email, password: strong }),
  verify: z.object({ token }),
  resend: z.object({ email }),
  forgot: z.object({ email }),
  reset: z.object({ token, password: strong }),
  logout: empty,
  preview: empty,
  summary: empty,
  profile: empty,
  rename: z.object({ username: username.max(80) }),
  addresses: empty,
  saveAddress: addressFields.extend({ id: id.optional() }),
  deleteAddress: identity,
  cart: empty,
  add: quantity,
  update: quantity,
  remove: product,
  clear: empty,
  wishlist: empty,
  like: product,
  unlike: product,
  quote: z.object({ code }),
  checkout: z.object({
    address,
    phone1: phone,
    phone2: z.union([phone, z.literal("")]).optional(),
    couponCode: code.optional(),
    revision: z.string().uuid(),
  }),
  orders: z.object({
    page: z.coerce.number().int().min(0).max(10000).default(0),
  }),
  order: identity,
  cancel: identity,
  payment: identity,
  cod: identity,
  selectTest: identity,
  confirmTest: identity,
  notifications: z.object({
    page: z.coerce.number().int().min(0).max(10000).default(0),
  }),
  mark: identity,
};
export type Op = keyof typeof actions;
export const guest = [
  "login",
  "register",
  "verify",
  "resend",
  "forgot",
  "reset",
];
export const authPages = [
  "login",
  "register",
  "verify-email",
  "forgot-password",
  "reset-password",
];
export function safePath(value: string | null, lang: string) {
  const home = "/" + lang + "/account";
  if (!value || value.length > 260 || !/^\/(ar|en)(\/[-a-z0-9]+)*$/.test(value))
    return home;
  return /^\/(ar|en)\/(login|register|verify-email|forgot-password|reset-password)/.test(
    value,
  )
    ? home
    : value;
}
export function accountPath(path: string) {
  return (
    authPages.includes(path) ||
    /^(account(\/(profile|security|addresses|notifications|orders(\/[1-9]\d*)?))?|wishlist|cart|checkout(\/(success|failure))?)$/.test(
      path,
    )
  );
}
export type Profile = {
  id: number;
  email: string;
  username: string;
  verified: boolean;
  active: boolean;
};
export type Address = {
  id: number;
  label: string;
  address: string;
  phone: string;
};
export type Item = {
  id: number;
  name: string;
  price: number;
  currency: string;
  stock: number;
  isAvailable: boolean;
  images: { url: string | null }[];
  slug?: string;
  sku?: string;
};
export type Cart = {
  cartItemList: { product: Item; quantity: number; lineTotal: number }[];
  totals: Record<string, number>;
};
export type Order = {
  id: number;
  orderItems: {
    productName: string;
    quantity: number;
    price: number;
    productCurrency: string;
  }[];
  address: string;
  phone1: string;
  phone2?: string;
  orderStatus: string;
  totalAmount: number;
  discountAmount: number;
  currency: string;
  trackingNumber?: string;
  coupon?: { code: string };
};
export type Payment = {
  orderId: number;
  amount: number;
  currency: string;
  method: string | null;
  status: string;
};
export type Notice = {
  id: number;
  orderId: number;
  message: string;
  eventType: string;
  createdAt: string;
  readAt: string | null;
};
type Page<T> = { items: T[]; totalPages: number };
export type Results = {
  preview: Results["summary"] | null;
  profile: Profile;
  addresses: Address[];
  cart: Cart;
  wishlist: { products: Item[] };
  orders: Page<Order>;
  order: Order;
  payment: Payment;
  notifications: Page<Notice>;
  quote: { code: string; discount: number; total: number };
  checkout: Order;
  summary: {
    user: Profile;
    administrator: boolean;
    cart: Cart;
    products: Item[];
    unread: number;
    revision: string;
    lab: boolean;
    lastOrder: number | null;
  };
};
export type ReadOp = keyof Results;
export type Result<K extends Op> = K extends ReadOp ? Results[K] : unknown;
