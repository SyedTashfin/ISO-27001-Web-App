import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
        Not found
      </p>
      <h1 className="mt-4 text-3xl font-semibold text-foreground">
        The module or page you requested does not exist.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-[#c1c3ca]">
        Return to the learning workspace and continue from the guided path.
      </p>
      <Link
        href="/learn"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-md bg-[#303449] px-5 text-sm font-medium text-white transition hover:bg-[#303449]"
      >
        Back to learning path
      </Link>
    </main>
  );
}
