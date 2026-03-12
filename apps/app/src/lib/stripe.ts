import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_API_KEY!, {
  apiVersion: "2025-08-27.basil",
});

export { PRICING_TIERS, type TierId } from "./pricing";
