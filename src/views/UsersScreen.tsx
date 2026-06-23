"use client";

import type { User } from "@/models/user";
import { useUsersViewModel } from "@/viewModels/useUsersViewModel";
import { UserSearchBar } from "@/views/UserSearchBar";
import { UserList } from "@/views/UserList";
import { Button } from "@/components/ui/button";

interface UsersScreenProps {
  initialUsers: User[];
}

export function UsersScreen({ initialUsers }: UsersScreenProps) {
  const vm = useUsersViewModel(initialUsers);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <UserSearchBar
          value={vm.searchTerm}
          onChange={vm.setSearchTerm}
          resultCount={vm.visibleUsers.length}
          totalCount={vm.totalCount}
        />
        <Button variant="ghost" size="sm" onClick={vm.reload} disabled={vm.isLoading}>
          {vm.isLoading ? "Rechargement…" : "Recharger"}
        </Button>
      </div>

      {vm.error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {vm.error}
        </p>
      )}

      <UserList
        users={vm.visibleUsers}
        isToggling={vm.isToggling}
        onToggle={vm.toggleActive}
      />
    </div>
  );
}
