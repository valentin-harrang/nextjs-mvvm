import type { User } from "@/models/user";
import { UserListItem } from "@/views/UserListItem";

interface UserListProps {
  users: User[];
  isToggling: (id: string) => boolean;
  onToggle: (id: string) => void;
}

export function UserList({ users, isToggling, onToggle }: UserListProps) {
  if (users.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
        Aucun utilisateur ne correspond à la recherche.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {users.map((user) => (
        <UserListItem
          key={user.id}
          user={user}
          isToggling={isToggling(user.id)}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}
