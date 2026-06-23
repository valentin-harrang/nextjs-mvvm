import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { User } from "@/models/user";
import { useUsersViewModel } from "@/viewModels/useUsersViewModel";

vi.mock("@/models/userRepository", () => ({
  getUsers: vi.fn(),
  toggleUserActive: vi.fn(),
}));

import { getUsers, toggleUserActive } from "@/models/userRepository";

const mockedGetUsers = vi.mocked(getUsers);
const mockedToggleUserActive = vi.mocked(toggleUserActive);

const USERS: User[] = [
  { id: "1", name: "Alice Martin", email: "alice@example.com", role: "Admin", isActive: true },
  { id: "2", name: "Bruno Costa", email: "bruno@example.com", role: "Éditeur", isActive: false },
];

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useUsersViewModel", () => {
  it("s'hydrate avec les utilisateurs initiaux du serveur", () => {
    const { result } = renderHook(() => useUsersViewModel(USERS));
    expect(result.current.visibleUsers).toEqual(USERS);
    expect(result.current.totalCount).toBe(2);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("gère une liste initiale vide", () => {
    const { result } = renderHook(() => useUsersViewModel([]));
    expect(result.current.visibleUsers).toEqual([]);
    expect(result.current.totalCount).toBe(0);
  });

  describe("recherche", () => {
    it("filtre par nom, insensible à la casse et en ignorant les espaces", () => {
      const { result } = renderHook(() => useUsersViewModel(USERS));
      act(() => result.current.setSearchTerm("  bru "));
      expect(result.current.visibleUsers.map((u) => u.id)).toEqual(["2"]);
    });

    it("renvoie toute la liste pour une recherche vide ou en espaces", () => {
      const { result } = renderHook(() => useUsersViewModel(USERS));
      act(() => result.current.setSearchTerm("   "));
      expect(result.current.visibleUsers).toHaveLength(2);
    });

    it("renvoie une liste vide quand rien ne correspond", () => {
      const { result } = renderHook(() => useUsersViewModel(USERS));
      act(() => result.current.setSearchTerm("zzz"));
      expect(result.current.visibleUsers).toEqual([]);
    });
  });

  describe("toggle (optimistic update)", () => {
    it("bascule l'UI immédiatement, marque le user en cours, puis réconcilie avec le serveur", async () => {
      let resolveToggle!: (user: User) => void;
      mockedToggleUserActive.mockReturnValueOnce(
        new Promise<User>((resolve) => {
          resolveToggle = resolve;
        }),
      );

      const { result } = renderHook(() => useUsersViewModel(USERS));

      let pending!: Promise<void>;
      act(() => {
        pending = result.current.toggleActive("1");
      });

      expect(result.current.visibleUsers.find((u) => u.id === "1")?.isActive).toBe(false);
      expect(result.current.isToggling("1")).toBe(true);

      await act(async () => {
        resolveToggle({ ...USERS[0], isActive: false });
        await pending;
      });

      expect(result.current.visibleUsers.find((u) => u.id === "1")?.isActive).toBe(false);
      expect(result.current.isToggling("1")).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it("revient à l'état initial (rollback) et affiche une erreur si l'API échoue", async () => {
      mockedToggleUserActive.mockRejectedValueOnce(new Error("network"));

      const { result } = renderHook(() => useUsersViewModel(USERS));

      await act(async () => {
        await result.current.toggleActive("1");
      });

      expect(result.current.visibleUsers.find((u) => u.id === "1")?.isActive).toBe(true);
      expect(result.current.error).toMatch(/Impossible/);
      expect(result.current.isToggling("1")).toBe(false);
    });

    it("réinitialise l'erreur au début d'un nouveau toggle", async () => {
      mockedToggleUserActive.mockRejectedValueOnce(new Error("network"));
      const { result } = renderHook(() => useUsersViewModel(USERS));

      await act(async () => {
        await result.current.toggleActive("1");
      });
      expect(result.current.error).not.toBeNull();

      mockedToggleUserActive.mockResolvedValueOnce({ ...USERS[1], isActive: true });
      await act(async () => {
        await result.current.toggleActive("2");
      });
      expect(result.current.error).toBeNull();
    });
  });

  describe("reload", () => {
    it("remplace la liste par les données fraîches du serveur", async () => {
      const fresh: User[] = [
        { id: "9", name: "Zoé Lambert", email: "zoe@example.com", role: "Admin", isActive: true },
      ];
      mockedGetUsers.mockResolvedValueOnce(fresh);

      const { result } = renderHook(() => useUsersViewModel(USERS));
      await act(async () => {
        await result.current.reload();
      });

      expect(result.current.visibleUsers).toEqual(fresh);
      expect(result.current.totalCount).toBe(1);
      expect(result.current.isLoading).toBe(false);
    });

    it("conserve la liste et affiche une erreur si le rechargement échoue", async () => {
      mockedGetUsers.mockRejectedValueOnce(new Error("boom"));

      const { result } = renderHook(() => useUsersViewModel(USERS));
      await act(async () => {
        await result.current.reload();
      });

      expect(result.current.totalCount).toBe(2);
      expect(result.current.error).toMatch(/recharger/);
      expect(result.current.isLoading).toBe(false);
    });
  });
});
