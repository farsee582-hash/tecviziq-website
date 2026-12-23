export const STATUSES = ["new", "contacted", "won", "lost"] as const;
export type EnquiryStatus = (typeof STATUSES)[number];

export type Enquiry = {
  id: string;
  createdAt: string;
  source: "contact" | "brief" | "chat";
  name: string;
  email: string;
  phone: string;
  company: string;
  services: string[];
  budget: string;
  timing: string;
  message: string;
  status: EnquiryStatus;
  note: string;
  chatId?: string; // the Vision chat it came from
};
