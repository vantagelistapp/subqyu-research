import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Logo size="lg" href={null} />
      <div className="prose-dark mt-10">
        <p>SUBQYU Research supplies research peptides, specialty compounds and laboratory essentials to independent researchers, labs and institutions across the United States.</p>
        <h2>What we stand for</h2>
        <ul>
          <li><b>Verified quality.</b> Every lot is independently tested, and every COA is published.</li>
          <li><b>Transparency.</b> Lot numbers, test methods and labs are listed for each product.</li>
          <li><b>Responsible supply.</b> We sell strictly for research use, verify age at purchase, and never provide dosing or medical guidance.</li>
        </ul>
        <p>Questions? <Link href="/contact">Get in touch</Link>.</p>
      </div>
    </div>
  );
}
