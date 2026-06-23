"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 text-center">
      <h1 className="text-xl font-semibold">Une erreur est survenue</h1>
      <p className="mt-2 text-muted-foreground">
        Impossible de charger les utilisateurs pour le moment.
      </p>
      <Button className="mt-6" onClick={reset}>
        Réessayer
      </Button>
    </main>
  );
}
