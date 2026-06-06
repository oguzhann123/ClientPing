import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  tone?: "green" | "amber" | "gray" | "blue";
};

const tones = {
  green: "bg-mint text-[#145236]",
  amber: "bg-[#fff3cd] text-[#7a5a00]",
  gray: "bg-[#eef0ec] text-[#4c554e]",
  blue: "bg-[#e5f0ff] text-[#244c85]",
};

export function Badge({ children, tone = "gray" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
