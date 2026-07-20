import type { UserDTO } from "./types";

export const SEEDED_USERS: UserDTO[] = [
  { id: "alice", name: "Alice Morgan", email: "alice@example.com" },
  { id: "bob", name: "Bob Chen", email: "bob@example.com" },
  { id: "carol", name: "Carol Singh", email: "carol@example.com" },
];

export function getUser(userId: string | null): UserDTO | null {
  return SEEDED_USERS.find((user) => user.id === userId) ?? null;
}
