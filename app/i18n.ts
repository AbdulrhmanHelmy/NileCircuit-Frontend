export const copy = {
  ar: {
    brand: "نايل سيركت",
    title: "تكنولوجيا تواكب يومك",
    menu: "الأقسام",
    demo: "متجر إلكترونيات تجريبي",
    other: "English",
    empty: "لا توجد أقسام متاحة حاليًا",
    error: "تعذّر تحميل الأقسام",
    retry: "حاول مرة أخرى",
    skip: "تخطّ إلى المحتوى",
    close: "إغلاق",
  },
  en: {
    brand: "NileCircuit",
    title: "Power your everyday.",
    menu: "Categories",
    demo: "Demo electronics store",
    other: "العربية",
    empty: "No categories available yet",
    error: "Unable to load categories",
    retry: "Try again",
    skip: "Skip to content",
    close: "Close",
  },
};
export function price(amount: number, locale: keyof typeof copy) {
  return new Intl.NumberFormat(locale + "-EG", {
    style: "currency",
    currency: "EGP",
  }).format(amount);
}
