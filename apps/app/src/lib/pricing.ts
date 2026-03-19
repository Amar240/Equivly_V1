export const PRICING_TIERS = [
  {
    id: "monthly",
    label: "Monthly Subscription",
    price: "$4.99",
    period: "/ month",
    priceId: "price_1TCT9sL99lxNGAQpg3eVMTi2",
    badge: null,
  },
  {
    id: "semester",
    label: "Semester Subscription",
    price: "$14.99",
    period: "/ semester",
    priceId: "price_1TCT8zL99lxNGAQpA9CPAHXc",
    badge: "Most popular",
  },
  {
    id: "annual",
    label: "Annual Subscription",
    price: "$39.99",
    period: "/ year",
    priceId: "price_1TCT7rL99lxNGAQp4L0W81Ig",
    badge: "Best value",
  },
] as const;

export type TierId = (typeof PRICING_TIERS)[number]["id"];
