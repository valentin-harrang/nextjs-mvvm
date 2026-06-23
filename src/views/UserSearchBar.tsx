import { Input } from "@/components/ui/input";

interface UserSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  totalCount: number;
}

export function UserSearchBar({ value, onChange, resultCount, totalCount }: UserSearchBarProps) {
  return (
    <div className="space-y-2">
      <Input
        type="search"
        placeholder="Rechercher par nom…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Rechercher un utilisateur par nom"
      />
      <p className="text-sm text-muted-foreground">
        {resultCount} / {totalCount} utilisateur{totalCount > 1 ? "s" : ""}
      </p>
    </div>
  );
}
