/** Shapes shared by the chat window, the chat API and the admin page. */
export type ChatMessage = {
  role: "visitor" | "vision";
  text: string;
  at: string;
  suggestions?: string[]; // quick replies offered under a Vision message
  contact?: boolean; // Vision offered the "leave your details" form
  basic?: boolean; // answered from the website text because the AI was not available
};

export type Chat = {
  id: string;
  createdAt: string;
  updatedAt: string;
  page: string; // where the visitor started the chat
  messages: ChatMessage[];
};

/** What the admin page shows: the chat, plus whether the latest messages were opened there. */
export type AdminChat = Chat & { unread: boolean };

/** One line of the streamed answer. */
export type ChatEvent =
  | { type: "start"; id: string }
  | { type: "text"; text: string }
  | { type: "done"; suggestions: string[]; contact: boolean }
  | { type: "error"; error: string };

export const MAX_MESSAGE = 1000;
export const MAX_VISITOR_MESSAGES = 50; // per chat
