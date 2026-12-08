import { db } from "@/lib/db";
import { PageHead } from "@/components/admin";
import { toggleMessage } from "../actions";

export default async function MessagesAdmin() {
  const msgs = await db.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return (
    <>
      <PageHead title="Contact messages" />
      <div className="space-y-4">
        {msgs.length === 0 && <p className="text-mute">No messages.</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`card p-5 ${m.handled ? "opacity-50" : ""}`}>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span><b>{m.name}</b> · <a href={`mailto:${m.email}`} className="text-magenta-300">{m.email}</a></span>
              <span className="text-mute">{m.createdAt.toLocaleString("en-US")}</span>
            </div>
            {m.subject && <div className="mt-2 font-semibold">{m.subject}</div>}
            <p className="mt-2 whitespace-pre-line text-sm text-chrome">{m.message}</p>
            <form action={toggleMessage} className="mt-3"><input type="hidden" name="id" value={m.id} /><button className="text-xs text-mute hover:text-magenta">{m.handled ? "Mark unhandled" : "Mark handled"}</button></form>
          </div>
        ))}
      </div>
    </>
  );
}
