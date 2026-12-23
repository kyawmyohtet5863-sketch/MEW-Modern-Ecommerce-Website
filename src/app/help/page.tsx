import type { Metadata } from "next";
import { deliveryMethods, FREE_DELIVERY_FROM, money } from "@/lib/pricing";

export const metadata: Metadata = { title: "Help" };

export default function Help() {
  const { standard, express } = deliveryMethods;
  return (
    <div className="wrap pt-10 md:pt-14">
      <h1 className="title">Help</h1>
      <div className="mt-10 max-w-[64ch] space-y-12 text-lg [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight">
        <section id="delivery" className="scroll-mt-8">
          <h2>Delivery</h2>
          <p>Standard delivery takes {standard.time.toLowerCase()} and costs {money(standard.price)}. It&apos;s free when your order is {money(FREE_DELIVERY_FROM)} or more. Express delivery arrives the next working day and costs {money(express.price)}.</p>
        </section>
        <section id="returns" className="scroll-mt-8">
          <h2>Returns</h2>
          <p>You have 30 days to send back anything unused. Opened beauty products can&apos;t be returned.</p>
        </section>
        <section id="demo" className="scroll-mt-8">
          <h2>About this demo</h2>
          <p>MEW is a portfolio project, not a real business. The products, prices and policies are examples, and the photos are 3D renders made for this site. You can fill a cart and place a test order. Nothing is charged, shipped or sent to a server.</p>
        </section>
      </div>
    </div>
  );
}
