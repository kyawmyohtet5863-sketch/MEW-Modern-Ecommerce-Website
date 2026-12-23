import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap min-h-[50vh] pt-10 md:pt-14">
      <h1 className="title">We can&apos;t find that page</h1>
      <p className="mt-4 max-w-[48ch] text-lg">The link may be old, or the product may be gone. Try the search above, or start from the full shop.</p>
      <Link href="/shop" className="btn mt-6">Shop everything</Link>
    </div>
  );
}
