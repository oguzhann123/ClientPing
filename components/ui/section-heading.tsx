type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="space-y-2">
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-wide text-leaf">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-2xl font-bold text-ink md:text-3xl">{title}</h2>
      {description ? (
        <p className="max-w-2xl text-sm leading-6 text-[#5d665f] md:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
