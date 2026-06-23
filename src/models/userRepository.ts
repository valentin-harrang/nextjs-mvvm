import { userSchema, usersSchema, type User } from "@/models/user";

async function resolveBaseUrl(): Promise<string> {
  if (typeof window !== "undefined") return "";

  const { headers } = await import("next/headers");
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

export async function getUsers(): Promise<User[]> {
  const baseUrl = await resolveBaseUrl();
  const response = await fetch(`${baseUrl}/api/users`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`getUsers a échoué (HTTP ${response.status}).`);
  }

  return usersSchema.parse(await response.json());
}

export async function toggleUserActive(id: string): Promise<User> {
  const baseUrl = await resolveBaseUrl();
  const response = await fetch(`${baseUrl}/api/users/${id}`, {
    method: "PATCH",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`toggleUserActive a échoué (HTTP ${response.status}).`);
  }

  return userSchema.parse(await response.json());
}
