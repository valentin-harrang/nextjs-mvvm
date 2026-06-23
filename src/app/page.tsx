import { getUsers } from "@/models/userRepository";
import { UsersScreen } from "@/views/UsersScreen";

export default async function Home() {
  const initialUsers = await getUsers();

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <header className="mb-8 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Utilisateurs</h1>
        <p className="text-muted-foreground">
          Liste des utilisateurs avec recherche et activation/désactivation.
        </p>
      </header>

      <UsersScreen initialUsers={initialUsers} />
    </main>
  );
}
