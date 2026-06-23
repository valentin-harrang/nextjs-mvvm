"use client";

import { useState } from "react";
import type { User } from "@/models/user";
import { getUsers, toggleUserActive } from "@/models/userRepository";

export interface UsersViewModel {
  visibleUsers: User[];
  totalCount: number;
  searchTerm: string;
  isLoading: boolean;
  error: string | null;
  isToggling: (id: string) => boolean;
  setSearchTerm: (term: string) => void;
  toggleActive: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

export function useUsersViewModel(initialUsers: User[]): UsersViewModel {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());

  const query = searchTerm.trim().toLowerCase();
  const visibleUsers = query
    ? users.filter((user) => user.name.toLowerCase().includes(query))
    : users;

  const isToggling = (id: string) => pendingIds.has(id);

  const setPending = (id: string, pending: boolean) => {
    setPendingIds((previous) => {
      const next = new Set(previous);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const flipLocally = (id: string) => {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === id ? { ...user, isActive: !user.isActive } : user,
      ),
    );
  };

  const toggleActive = async (id: string) => {
    setError(null);
    setPending(id, true);
    flipLocally(id);

    try {
      const updated = await toggleUserActive(id);
      setUsers((previous) =>
        previous.map((user) => (user.id === id ? updated : user)),
      );
    } catch {
      flipLocally(id);
      setError("Impossible de mettre à jour cet utilisateur. Réessaie.");
    } finally {
      setPending(id, false);
    }
  };

  const reload = async () => {
    setIsLoading(true);
    setError(null);
    try {
      setUsers(await getUsers());
    } catch {
      setError("Impossible de recharger la liste.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    visibleUsers,
    totalCount: users.length,
    searchTerm,
    isLoading,
    error,
    isToggling,
    setSearchTerm,
    toggleActive,
    reload,
  };
}
