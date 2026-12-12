import Link from "next/link";

export function AuthCard({ title, description, children }: Readonly<{
  title: string;
  description: string;
  children: React.ReactNode;
}>) {
  return <main className="grid min-h-screen place-items-center px-5 py-12">
    <section className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-[0_24px_70px_-40px_rgba(20,33,31,0.35)] sm:p-8">
      <Link href="/" className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-accent-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-accent text-xs font-black text-white">G</span>
        Gym Management
      </Link>
      <h1 className="mt-8 text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  </main>;
}
