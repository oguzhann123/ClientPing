import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <section
      className={`rounded-lg border border-line bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}
