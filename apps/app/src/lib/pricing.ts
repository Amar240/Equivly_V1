export const PRICING_TIERS = [
  {
    id: "biweekly",
    label: "2-Week Pass",
    price: "$7.99",
    period: "/ 2 weeks",
    priceId: "price_1TAFlxL99lxNGAQpCLNc6tJ5",
    badge: null,
  },
  {
    id: "fourmonth",
    label: "4-Month Pass",
    price: "$26.99",
    period: "/ 4 months",
    priceId: "price_1TAFlyL99lxNGAQpMhxoC0CI",
    badge: "Best for transfers",
  },
  {
    id: "monthly",
    label: "Monthly",
    price: "$9.99",
    period: "/ month",
    priceId: "price_1TAFlyL99lxNGAQpHH3PyHf9",
    badge: null,
  },
  {
    id: "annual",
    label: "Annual",
    price: "$59.99",
    period: "/ year",
    priceId: "price_1TAFlzL99lxNGAQpgjHkKNyZ",
    badge: "Best value",
  },
] as const;

export type TierId = (typeof PRICING_TIERS)[number]["id"];
