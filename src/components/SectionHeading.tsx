type SectionHeadingProps = {
  children: string;
  className?: string;
};

export function SectionHeading({ children, className = "" }: SectionHeadingProps) {
  return (
    <h2
      className={`m-0 font-primary text-[clamp(2rem,5vw,3.25rem)] leading-none font-medium tracking-[0.06em] uppercase ${className}`}
    >
      {children}
    </h2>
  );
}
