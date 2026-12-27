const arabicLabels = new Map([
  ["Mobiles & Accessories", "الهواتف والإكسسوارات"],
  ["Laptops & Computers", "الحواسيب المحمولة والمكتبية"],
  ["Audio & Headphones", "الصوتيات وسماعات الرأس"],
  ["Gaming", "الألعاب"],
  ["Wearables", "الأجهزة القابلة للارتداء"],
  ["Monitors & Displays", "الشاشات"],
  ["Power & Charging", "الطاقة والشحن"],
  ["Smart Home", "المنزل الذكي"],
]);

export function categoryLabel(name: string, en: boolean) {
  return en ? name : (arabicLabels.get(name) ?? name);
}
