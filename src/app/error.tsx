"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap min-h-[50vh] pt-10 md:pt-14">
      <h1 className="title">This page didn&apos;t load</h1>
      <p className="mt-4 max-w-[48ch] text-lg">Something broke on our side. Your cart is safe. Try again, or go back to the shop.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={reset} className="btn">Try again</button>
        <Link href="/shop" className="btn-line">Shop everything</Link>
      </div>
    </div>
  );
}
