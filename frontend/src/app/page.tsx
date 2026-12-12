import { BackendStatus } from "@/features/platform/backend-status";
import Link from "next/link";

const foundationAreas = [
  { label: "Backend API", value: "Spring Boot", detail: "REST API foundation" },
  { label: "Data store", value: "PostgreSQL", detail: "Flyway migrations" },
  { label: "Web application", value: "Next.js", detail: "TypeScript enabled" },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-10">
      <header className="flex items-center justify-between gap-4">
        <a className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent" href="#home" aria-label="Gym Management Platform home">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-accent text-sm font-black text-white">G</span>
          <span>
            <span className="block text-sm font-bold tracking-tight text-foreground">Gym Management</span>
            <span className="mt-0.5 block text-xs text-muted">Platform foundation</span>
          </span>
        </a>
        <Link href="/login" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark">Sign in</Link>
      </header>

      <section id="home" className="grid flex-1 content-center gap-8 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:py-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1.5 text-xs font-semibold text-accent-dark shadow-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            Configurable by design
          </p>
          <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl">
            A stronger foundation for everyday gym operations.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
            The application shell is ready. Technical services can now be connected while gym-specific policies remain configurable as the product takes shape.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-lg bg-accent-soft px-3 py-2 font-medium text-accent-dark">Backend: Spring Boot</span>
            <span className="rounded-lg bg-white px-3 py-2 font-medium text-foreground ring-1 ring-line">Frontend: Next.js</span>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-line bg-white/80 p-3 shadow-[0_24px_70px_-40px_rgba(20,33,31,0.35)] backdrop-blur-sm sm:p-4">
          <div className="rounded-[1.25rem] bg-[#f8faf9] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Workspace</p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">Foundation overview</h2>
              </div>
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-white text-accent shadow-sm ring-1 ring-line">
                <svg viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {foundationAreas.map((area) => (
                <article key={area.label} className="rounded-xl border border-line bg-white p-4">
                  <p className="text-xs font-medium text-muted">{area.label}</p>
                  <p className="mt-2 text-base font-semibold text-foreground">{area.value}</p>
                  <p className="mt-1 text-xs text-muted">{area.detail}</p>
                </article>
              ))}
            </div>
            <div className="mt-4">
              <BackendStatus />
            </div>
          </div>
        </div>
      </section>

      <footer className="flex flex-col gap-2 border-t border-line py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Secure gym access is available. Operational workflows will be added in later milestones.</p>
        <p>Secure, modular, and ready to evolve.</p>
      </footer>
    </main>
  );
}
