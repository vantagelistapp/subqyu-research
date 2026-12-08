import { ForgotForm } from "@/components/AuthForms";

export const metadata = { title: "Forgot password" };

export default function ForgotPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-bold">Reset password</h1>
      <div className="card mt-6 p-6"><ForgotForm /></div>
    </div>
  );
}
