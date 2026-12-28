import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { isAdmin, passwordIsSet } from "@/lib/admin-auth";
import { readChats } from "@/lib/chat-store";
import { enquiriesReady, readEnquiries } from "@/lib/enquiry-store";
import { readContent, readWorks, storageReady, usesBlob } from "@/lib/works-store";
import { AdminApp } from "./AdminApp";
import { SignIn } from "./SignIn";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false }, alternates: { canonical: null } };

export default function AdminPage() {
  return (
    <div data-admin className="min-h-screen bg-surface">
      <Suspense fallback={<p className="p-10 text-muted">Loading…</p>}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  await connection(); // the session check compares against the current time
  if (!(await isAdmin())) return <SignIn ready={passwordIsSet()} live={Boolean(process.env.VERCEL)} />;
  const [data, content, enquiries, chats] = await Promise.all([readWorks(), readContent(), readEnquiries(), readChats()]);
  return <AdminApp data={data} content={content} enquiries={enquiries} chats={chats} now={new Date().toISOString()} cloud={usesBlob()} storage={storageReady()} enquiriesReady={enquiriesReady()} />;
}
