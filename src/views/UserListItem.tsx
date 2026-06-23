import type { User } from "@/models/user";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UserListItemProps {
  user: User;
  isToggling: boolean;
  onToggle: (id: string) => void;
}

export function UserListItem({ user, isToggling, onToggle }: UserListItemProps) {
  const actionLabel = user.isActive ? "Désactiver" : "Activer";

  return (
    <li className="flex items-center justify-between gap-4 rounded-lg border p-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{user.name}</span>
          <Badge variant={user.isActive ? "default" : "secondary"}>
            {user.isActive ? "Actif" : "Inactif"}
          </Badge>
        </div>
        <p className="truncate text-sm text-muted-foreground">
          {user.email} · {user.role}
        </p>
      </div>

      <Button
        variant={user.isActive ? "outline" : "default"}
        size="sm"
        disabled={isToggling}
        onClick={() => onToggle(user.id)}
        aria-label={isToggling ? "Mise à jour en cours…" : actionLabel}
      >
        {isToggling ? "…" : actionLabel}
      </Button>
    </li>
  );
}
