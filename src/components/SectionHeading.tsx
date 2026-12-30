type SectionHeadingProps = {
  children: string;
  className?: string;
};

/** Poster-size heading. Takes its colour from the section. */
export function SectionHeading({ children, className = "" }: SectionHeadingProps) {
  return (
    <h2
      className={`m-0 font-primary text-[clamp(4rem,17vw,17rem)] leading-[0.95] font-bold tracking-[-0.02em] uppercase ${className}`}
    >
      {children}
    </h2>
  );
}
