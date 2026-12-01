"use client";

import React, { useSyncExternalStore } from "react";
import { format } from "date-fns";
import { Button, useToast } from "./ui";

const noop = () => () => {};

/**
 * Lets a player who solved today's day share how it went: a short text with
 * their points and a link to the day. The answer itself is not included.
 */
export function ShareResult({
  id,
  date,
  points,
  maxPoints,
}: {
  id: number;
  date: string;
  points: number;
  maxPoints: number;
}) {
  const toast = useToast();
  // Only known in the browser; false on the server so hydration matches.
  const canShare = useSyncExternalStore(
    noop,
    () => "share" in navigator,
    () => false
  );
  const dayNumber = format(new Date(date), "d");

  const shareText = () =>
    [
      `🎄 Musikkjulekalender – luke ${dayNumber}`,
      `Jeg fant svaret og fikk ${points} av ${maxPoints} poeng! 🎶`,
      `Klarer du det? ${window.location.origin}/p/${id}`,
    ].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText());
      toast({
        title: "Kopiert!",
        description: "Lim inn resultatet der du vil dele det.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
    } catch {
      toast({
        title: "Kunne ikke kopiere",
        description: "Nettleseren din tillot ikke kopiering.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  }

  async function share() {
    try {
      await navigator.share({ text: shareText() });
    } catch {
      // Cancelled, or sharing not allowed: nothing to do.
    }
  }


  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-green-200 pt-4">
      <p className="mr-auto text-sm text-gray-700">
        Skryt litt! Del resultatet ditt – uten å røpe svaret.
      </p>
      <Button
        onClick={copy}
        className="bg-primary text-white hover:bg-[#741111] active:bg-[#5c0d0d]"
      >
        Kopier resultat
      </Button>
      {canShare ? <Button onClick={share}>Del …</Button> : null}
    </div>
  );
}
