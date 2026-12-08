import Link from "next/link";
import { FileText, FlaskConical, Fingerprint, ShieldCheck, Microscope, Snowflake } from "lucide-react";

export const metadata = { title: "Quality & testing" };

const steps = [
  { icon: FlaskConical, title: "Independent third-party testing", text: "Every production lot is sent to an independent analytical laboratory before it is listed for sale." },
  { icon: Microscope, title: "Identity & purity analysis", text: "Lots are analyzed by HPLC for purity and by mass spectrometry for identity. We list only lots that meet our 99%+ purity standard for peptides." },
  { icon: FileText, title: "Batch-specific COAs", text: "Each lot has its own Certificate of Analysis. The lot number on your vial matches a COA you can look up any time." },
  { icon: Fingerprint, title: "Full traceability", text: "Lot numbers are recorded on every order, so any vial can be traced back to its test results." },
  { icon: Snowflake, title: "Proper storage & handling", text: "Lyophilized products are stored cold, sealed and protected from light until they ship." },
  { icon: ShieldCheck, title: "Research use only", text: "All products are sold strictly for in-vitro laboratory research by qualified purchasers." },
];

export default function QualityPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="eyebrow">Quality you can verify</div>
      <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">Every batch. Tested. Documented. Verified.</h1>
      <p className="mt-6 max-w-2xl text-chrome/80">Our quality program is built around one idea: you should be able to verify what you buy before you use it in your research.</p>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.title} className="card p-6">
            <s.icon className="h-9 w-9 text-magenta" strokeWidth={1.5} />
            <h2 className="mt-4 font-display text-lg font-bold">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-mute">{s.text}</p>
          </div>
        ))}
      </div>
      <div className="card mt-12 flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold">Have a lot number?</h2>
          <p className="mt-1 text-mute">Look up the Certificate of Analysis for any vial.</p>
        </div>
        <Link href="/coa" className="btn-hot">COA lookup</Link>
      </div>
    </div>
  );
}
