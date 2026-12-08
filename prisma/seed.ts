/* Seeds categories, a SAMPLE catalog and the first admin user.
   Replace sample products, prices and stock with your real catalog before launch.
   No COA lots are seeded: add real lab results per product in Admin → Products. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const categories = [
  { slug: "peptides", name: "Peptides", tagline: "High-purity research peptides", description: "Lyophilized research peptides and analogs, third-party tested with batch-specific COAs.", sortOrder: 1 },
  { slug: "research-compounds", name: "Research Compounds", tagline: "Specialty research materials", description: "Lab-grade specialty compounds for in-vitro research.", sortOrder: 2 },
  { slug: "supplies-labware", name: "Supplies & Labware", tagline: "Essential lab tools", description: "Vials, filters and handling supplies for the research lab.", sortOrder: 3 },
];

const RUO = "\n\nThis product is supplied for laboratory research use only. It is not a drug, food or cosmetic and is not for human or veterinary use.";

const products = [
  { slug: "bpc-157", name: "BPC-157", subtitle: "Lyophilized research peptide", category: "peptides", featured: true, purity: "≥99%", form: "Lyophilized powder", casNumber: "137525-51-0", molecularFormula: "C62H98N16O22", molecularWeight: "1419.53 g/mol", sequence: "Gly-Glu-Pro-Pro-Pro-Gly-Lys-Pro-Ala-Asp-Asp-Ala-Gly-Leu-Val", storage: "Store lyophilized at -20°C, protected from light.", description: "BPC-157 is a synthetic 15-amino-acid peptide fragment studied in preclinical and in-vitro research models." + RUO, variants: [["5 mg", "SQ-BPC-5", 4900, 60], ["10 mg", "SQ-BPC-10", 8500, 40]] },
  { slug: "tb-500", name: "TB-500", subtitle: "Lyophilized research peptide", category: "peptides", featured: true, purity: "≥99%", form: "Lyophilized powder", casNumber: "77591-33-4", molecularFormula: "C212H350N56O78S", molecularWeight: "4963.44 g/mol", storage: "Store lyophilized at -20°C, protected from light.", description: "TB-500 is a synthetic peptide corresponding to an active region of thymosin beta-4, used in laboratory research." + RUO, variants: [["10 mg", "SQ-TB5-10", 7900, 40]] },
  { slug: "cjc-1295-no-dac", name: "CJC-1295 (no DAC)", subtitle: "Lyophilized research peptide", category: "peptides", featured: true, purity: "≥99%", form: "Lyophilized powder", casNumber: "863288-34-0", molecularFormula: "C152H252N44O42", molecularWeight: "3367.9 g/mol", storage: "Store lyophilized at -20°C, protected from light.", description: "CJC-1295 without DAC (also known as modified GRF 1-29) is a synthetic peptide analog used in endocrine research models." + RUO, variants: [["5 mg", "SQ-CJC-5", 6900, 35]] },
  { slug: "ipamorelin", name: "Ipamorelin", subtitle: "Lyophilized research peptide", category: "peptides", featured: true, purity: "≥99%", form: "Lyophilized powder", casNumber: "170851-70-4", molecularFormula: "C38H49N9O5", molecularWeight: "711.85 g/mol", sequence: "Aib-His-D-2-Nal-D-Phe-Lys-NH2", storage: "Store lyophilized at -20°C, protected from light.", description: "Ipamorelin is a synthetic pentapeptide studied as a selective ghrelin-receptor agonist in research settings." + RUO, variants: [["5 mg", "SQ-IPA-5", 5900, 50], ["10 mg", "SQ-IPA-10", 9900, 25]] },
  { slug: "ghk-cu", name: "GHK-Cu", subtitle: "Copper tripeptide, lyophilized", category: "peptides", featured: false, purity: "≥99%", form: "Lyophilized powder", casNumber: "89030-95-5", molecularFormula: "C14H22CuN6O4", molecularWeight: "401.9 g/mol", sequence: "Gly-His-Lys (Cu2+)", storage: "Store lyophilized at -20°C, protected from light.", description: "GHK-Cu is a copper-binding tripeptide complex widely used in cell-culture research." + RUO, variants: [["50 mg", "SQ-GHK-50", 4500, 40]] },
  { slug: "nad-plus", name: "NAD+", subtitle: "Research-grade coenzyme", category: "research-compounds", featured: false, purity: "≥99%", form: "Lyophilized powder", casNumber: "53-84-9", molecularFormula: "C21H27N7O14P2", molecularWeight: "663.43 g/mol", storage: "Store at -20°C, keep dry.", description: "Nicotinamide adenine dinucleotide (NAD+) for biochemical and enzymatic assay research." + RUO, variants: [["500 mg", "SQ-NAD-500", 8900, 30]] },
  { slug: "sterile-empty-vials", name: "Sterile Empty Vials", subtitle: "10 mL glass, crimp-sealed (pack of 10)", category: "supplies-labware", featured: false, form: "Borosilicate glass", storage: "Store at room temperature.", description: "Sterile, depyrogenated 10 mL borosilicate glass vials with rubber stopper and aluminum crimp seal. Ideal for aliquoting and sample storage in the lab.", variants: [["10-pack", "SQ-VIAL-10", 1900, 100]] },
  { slug: "syringe-filters-022", name: "0.22 µm Syringe Filters", subtitle: "PES membrane, sterile (pack of 25)", category: "supplies-labware", featured: false, form: "PES membrane, 25 mm", storage: "Store at room temperature.", description: "Individually packed sterile 0.22 µm PES syringe filters for clarification and sterile filtration of laboratory solutions.", variants: [["25-pack", "SQ-FILT-25", 2900, 80]] },
];

async function main() {
  for (const c of categories) await db.category.upsert({ where: { slug: c.slug }, create: c, update: c });
  const cats = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));

  // Sample products are only added to an empty store, so products you delete never come back.
  const hasProducts = (await db.product.count()) > 0;
  for (const p of hasProducts ? [] : products) {
    const { variants, category, ...data } = p;
    const exists = await db.product.findUnique({ where: { slug: p.slug } });
    if (exists) continue;
    await db.product.create({
      data: {
        ...data,
        categoryId: cats[category],
        variants: { create: variants.map(([label, sku, priceCents, stock], i) => ({ label: label as string, sku: sku as string, priceCents: priceCents as number, stock: stock as number, sortOrder: i })) },
      },
    });
  }

  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    // Creates the admin once. Changing ADMIN_PASSWORD later does not overwrite a password set in the app.
    await db.user.upsert({
      where: { email },
      create: { email, name: "Store Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
      update: { role: "ADMIN" },
    });
    console.log(`Admin user ready: ${email}`);
  } else {
    console.log("Set ADMIN_EMAIL and ADMIN_PASSWORD to create the first admin user.");
  }
}

main().finally(() => db.$disconnect());
