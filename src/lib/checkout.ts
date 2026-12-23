import { z } from "zod";
import type { CartItem, DeliveryMethod } from "./pricing";

export const countries = ["Australia", "Canada", "Germany", "Japan", "Myanmar", "Singapore", "Thailand", "United Kingdom", "United States"];

export const checkoutSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address").pipe(z.email("Enter an email address like name@example.com")),
  name: z.string().trim().min(2, "Enter your full name"),
  address: z.string().trim().min(5, "Enter your street address"),
  city: z.string().trim().min(2, "Enter your town or city"),
  postcode: z.string().trim().min(3, "Enter your postal code").max(12, "Postal codes have 12 characters or fewer"),
  country: z.string("Choose a country").refine((c) => countries.includes(c), "Choose a country"),
  delivery: z.enum(["standard", "express"]),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
export type Order = { id: string; items: CartItem[]; delivery: DeliveryMethod; email: string; name: string };
export const ORDER_KEY = "mew-last-order";
