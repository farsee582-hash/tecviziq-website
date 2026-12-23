import "server-only";
import type { AdminChat, Chat } from "./chat-types";
import { privateStore, validId } from "./private-store";

const chats = privateStore<Chat>("chats");
// "Opened in admin" is kept apart from the chat, so opening one while the visitor
// is still typing can never overwrite their new messages.
const seen = privateStore<{ id: string; at: string }>("chats-seen");

export const SHOWN_CHATS = 200;

export const readChat = chats.read;
export const writeChat = (c: Chat) => chats.write(c.id, c);

/** Latest activity first. */
export async function readChats(): Promise<AdminChat[]> {
  const [all, marks] = await Promise.all([chats.readLatest(SHOWN_CHATS), seen.readLatest(SHOWN_CHATS)]);
  const seenAt = new Map(marks.map((m) => [m.id, m.at]));
  return all
    .map((c) => ({ ...c, unread: (seenAt.get(c.id) ?? "") < c.updatedAt }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function markChatSeen(id: string, at: string) {
  if (validId(id)) await seen.write(id, { id, at });
}

export async function deleteChat(id: string) {
  await Promise.all([chats.remove(id), seen.remove(id)]);
}
