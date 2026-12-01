import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import { buttonClasses, cn } from "./ui";

export type TodayStatus = "unsolved" | "partial" | "solved";

/**
 * A big link to today's day at the top of the front page, so players don't
 * have to scroll past everything to find today's door on a phone.
 */
export function TodayLink({
  id,
  date,
  status,
  points,
}: {
  id: number;
  date: string;
  status: TodayStatus;
  points: number;
}) {
  const day = new Date(date);
  const statusText =
    status === "solved"
      ? `Løst! Du fikk ${points} poeng ✓`
      : status === "partial"
        ? `Du har ${points} poeng så langt – mer å finne`
        : "Ikke løst ennå. Svar tidlig for flest poeng!";

  return (
    <Link
      href={`/p/${id}`}
      className="group flex flex-wrap items-center justify-between gap-3 rounded-[5px] bg-white p-4 shadow-card focus-visible:ring-2 focus-visible:ring-[#4299e1]/60 focus-visible:outline-none"
    >
      <div className="min-w-0">
        <p className="text-xl font-bold text-primary">
          Dagens luke{" "}
          <span className="font-normal text-gray-600">
            · {format(day, "d. MMMM", { locale: nb })}
          </span>
        </p>
        <p
          className={cn(
            "text-gray-700",
            status === "solved" && "font-medium text-green-800"
          )}
        >
          {statusText}
        </p>
      </div>
      <span
        className={buttonClasses(
          "default",
          "bg-primary text-white group-hover:bg-[#741111] hover:bg-[#741111] active:bg-[#5c0d0d] max-sm:w-full"
        )}
      >
        {status === "solved" ? "Se luken →" : "Gå til luken →"}
      </span>
    </Link>
  );
}
