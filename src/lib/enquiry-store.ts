import "server-only";
import type { Enquiry } from "./enquiry-types";
import { privateStorageReady, privateStore } from "./private-store";

/** Customer enquiries, one private file each. */
const store = privateStore<Enquiry>("enquiries");
export const enquiriesReady = privateStorageReady;

export const writeEnquiry = (e: Enquiry) => store.write(e.id, e);
/** Newest first. */
export const readEnquiries = () => store.readLatest(500);
export const deleteEnquiry = store.remove;

export async function updateEnquiry(id: string, patch: Pick<Enquiry, "status" | "note">) {
  const old = await store.read(id);
  if (!old) return false;
  await store.write(id, { ...old, ...patch });
  return true;
}
