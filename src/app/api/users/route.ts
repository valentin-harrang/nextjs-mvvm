import { findAllUsers } from "@/server/usersData";
import { simulateNetworkLatency } from "@/lib/delay";

export const dynamic = "force-dynamic";

export async function GET() {
  await simulateNetworkLatency();
  return Response.json(findAllUsers());
}
