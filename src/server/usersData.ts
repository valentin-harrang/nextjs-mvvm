import type { User } from "@/models/user";

const users: User[] = [
  { id: "1", name: "Alice Martin", email: "alice@example.com", role: "Admin", isActive: true },
  { id: "2", name: "Bruno Costa", email: "bruno@example.com", role: "Éditeur", isActive: true },
  { id: "3", name: "Chloé Nguyen", email: "chloe@example.com", role: "Lecteur", isActive: false },
  { id: "4", name: "David Lefèvre", email: "david@example.com", role: "Éditeur", isActive: true },
  { id: "5", name: "Emma Rossi", email: "emma@example.com", role: "Lecteur", isActive: false },
  { id: "6", name: "Farid Benali", email: "farid@example.com", role: "Admin", isActive: true },
];

export function findAllUsers(): User[] {
  return users.map((user) => ({ ...user }));
}

export function toggleUserActive(id: string): User | undefined {
  const user = users.find((candidate) => candidate.id === id);
  if (!user) return undefined;
  user.isActive = !user.isActive;
  return { ...user };
}
