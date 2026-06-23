import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <div className="mb-8 space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-10 w-full" />
      <div className="mt-4 space-y-2">
        {["a", "b", "c", "d"].map((key) => (
          <Skeleton key={key} className="h-[72px] w-full rounded-lg" />
        ))}
      </div>
    </main>
  );
}
