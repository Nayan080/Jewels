import { brand } from "@/config/brand";

const formatter = new Intl.NumberFormat(brand.currency.locale, {
  style: "currency",
  currency: brand.currency.code,
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return formatter.format(amount);
}
