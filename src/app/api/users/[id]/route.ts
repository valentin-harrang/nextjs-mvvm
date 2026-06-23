import { toggleUserActive } from "@/server/usersData";
import { simulateNetworkLatency } from "@/lib/delay";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, { params }: RouteParams) {
  await simulateNetworkLatency();

  const { id } = await params;
  const updated = toggleUserActive(id);

  if (!updated) {
    return Response.json({ error: "Utilisateur introuvable." }, { status: 404 });
  }

  return Response.json(updated);
}
