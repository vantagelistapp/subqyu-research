import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageHead, td, th } from "@/components/admin";
import { saveDiscount, toggleDiscount } from "../actions";

export default async function DiscountsAdmin() {
  const codes = await db.discountCode.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHead title="Discount codes" />
      <form action={saveDiscount} className="card mb-8 grid gap-3 p-5 md:grid-cols-6">
        <div><label className="label">Code</label><input name="code" required className="input uppercase" /></div>
        <div><label className="label">% off</label><input name="percentOff" type="number" min={1} max={100} className="input" /></div>
        <div><label className="label">or $ off</label><input name="amountOff" className="input" /></div>
        <div><label className="label">Min subtotal $</label><input name="minSubtotal" className="input" /></div>
        <div><label className="label">Max uses</label><input name="maxUses" type="number" className="input" /></div>
        <div><label className="label">Expires</label><input name="expiresAt" type="date" className="input" /></div>
        <div className="md:col-span-6"><button className="btn-hot">Create code</button></div>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr><th className={th}>Code</th><th className={th}>Value</th><th className={th}>Min</th><th className={th}>Uses</th><th className={th}>Expires</th><th className={th}>Status</th></tr></thead>
          <tbody className="divide-y divide-line">
            {codes.map((c) => (
              <tr key={c.id}>
                <td className={`${td} font-mono font-bold`}>{c.code}</td>
                <td className={td}>{c.percentOff ? `${c.percentOff}%` : formatMoney(c.amountOffCents ?? 0)}</td>
                <td className={td}>{formatMoney(c.minSubtotalCents)}</td>
                <td className={td}>{c.uses}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                <td className={td}>{c.expiresAt?.toLocaleDateString("en-US") ?? "-"}</td>
                <td className={td}><form action={toggleDiscount}><input type="hidden" name="id" value={c.id} /><button className={c.active ? "text-green-300" : "text-mute"}>{c.active ? "Active" : "Disabled"}</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
