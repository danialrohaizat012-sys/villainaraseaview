"use client";
import { useActionState } from "react";
import { login } from "../actions";
import { Logo } from "@/components/Logo";

export default function Login() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-4">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-sand-50 p-8 shadow-2xl">
        <div className="text-center"><Logo size="lg" /></div>
        <p className="mt-2 text-center text-sm text-ink/60">Panel pengurusan</p>
        <label className="mt-8 block">
          <span className="label">Emel</span>
          <input name="email" type="email" required autoComplete="username" className="input" />
        </label>
        <label className="mt-3 block">
          <span className="label">Kata laluan</span>
          <input name="password" type="password" required autoComplete="current-password" className="input" />
        </label>
        {state?.error && <p className="mt-3 text-sm text-red-700">{state.error}</p>}
        <button className="btn-dark mt-6 w-full py-3" disabled={pending}>{pending ? "Masuk…" : "Log Masuk"}</button>
      </form>
    </main>
  );
}
