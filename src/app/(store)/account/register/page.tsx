import { RegisterForm } from "@/components/AuthForms";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-bold">Create account</h1>
      <div className="card mt-6 p-6"><RegisterForm next={next} /></div>
    </div>
  );
}
