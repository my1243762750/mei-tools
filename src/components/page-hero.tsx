export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-10">
      <p className="text-sm font-semibold text-[var(--mei-primary)]">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--mei-text-primary)] sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-4xl text-base leading-7 text-[var(--mei-text-secondary)]">
        {description}
      </p>
    </section>
  );
}
