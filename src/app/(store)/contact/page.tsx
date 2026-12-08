import { site } from "@/lib/config";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="eyebrow">Support</div>
      <h1 className="mt-3 font-display text-4xl font-bold">Contact us</h1>
      <p className="mt-3 text-mute">Email <a href={`mailto:${site.supportEmail}`} className="text-magenta-300">{site.supportEmail}</a> or send a message below.</p>
      <div className="card mt-8 p-6"><ContactForm /></div>
    </div>
  );
}
