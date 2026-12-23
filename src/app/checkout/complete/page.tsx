import type { Metadata } from "next";
import { OrderComplete } from "@/components/order-complete";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };
export default function Page() { return <OrderComplete />; }
