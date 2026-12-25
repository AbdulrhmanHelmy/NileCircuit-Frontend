const groups = [
  [
    "Mobiles & Accessories",
    "هواتف وإكسسوارات",
    "Nova S9|Aero Lite|Nova Max|Aero Plus",
    15990,
  ],
  [
    "Laptops & Computers",
    "لابتوب وكمبيوتر",
    "Atlas Air|Core Book|Atlas Studio|Core Mini",
    32800,
  ],
  [
    "Audio & Headphones",
    "صوتيات وسماعات",
    "Pulse H1 Pro|Pulse Buds X|Pulse Studio|Pulse Air",
    3290,
  ],
  ["Gaming", "ألعاب", "Strike K75|Vector Pad|Strike Mini|Vector M2", 2490],
  [
    "Wearables",
    "أجهزة قابلة للارتداء",
    "Orbit Watch S3|Orbit Fit|Orbit Steel|Orbit Run",
    3990,
  ],
  ["Monitors & Displays", "شاشات", "Vista 27|Arc Wide|Vista 24|Arc Pro", 8890],
  [
    "Power & Charging",
    "طاقة وشحن",
    "ChargeMax 20K|Volt Duo|ChargeMax Go|Volt Mini",
    1190,
  ],
  ["Smart Home", "منزل ذكي", "Halo Cam|Echo Sphere|Halo Mini|Echo Home", 1890],
] as const;
export function manifest(en: boolean) {
  const categories = groups.map(([english, arabic], index) => ({
    id: index + 1,
    name: en ? english : arabic,
  }));
  const products = groups.flatMap(([english, arabic, names, base], index) =>
    names.split("|").map((name, n) => {
      const id = index * 4 + n + 1;
      const stock = id % 7 === 0 ? 0 : (id % 13) + 1;
      return {
        id,
        name,
        slug: name.toLowerCase().replaceAll(" ", "-"),
        sku: "NC-" + id,
        category: categories[index],
        currency: "EGP",
        price: base + [0, -500, 920, 310][n],
        stock,
        isAvailable: stock > 0,
        description: en
          ? `${name} belongs to the ${english} range. Designed for ${["daily use", "travel", "a dedicated workspace", "compact spaces"][n]}.`
          : `‏${name} من مجموعة ${arabic}. صُمّم خصيصًا ${["للاستخدام اليومي", "للسفر", "لمساحة العمل", "للمساحات الصغيرة"][n]}.`,
        images: ["main", "detail"].map((view) => ({
          url: "/demo/" + id + "-" + view + ".webp",
        })),
      };
    }),
  );
  return { categories, products };
}
