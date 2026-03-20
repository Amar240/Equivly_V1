export const PRICING_TIERS = [
  {
    id: "monthly",
    label: "Monthly Subscription",
    price: "$4.99",
    period: "/ month",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_MONTHLY!,
    badge: null,
  },
  {
    id: "semester",
    label: "Semester Subscription",
    price: "$14.99",
    period: "/ semester",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_SEMESTER!,
    badge: "Popular",
  },
  {
    id: "annual",
    label: "Annual Subscription",
    price: "$39.99",
    period: "/ year",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ANNUAL!,
    badge: "Best value",
  },
] as const;

export type TierId = (typeof PRICING_TIERS)[number]["id"];
