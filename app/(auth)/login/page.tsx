"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Blinds,
  CalendarCheck,
  CircleAlert,
  Eye,
  EyeOff,
  Leaf,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/lib/browserClient";
import Button from "@/components/ui/buttons/button";
import Input from "@/components/ui/inputs/inputField";

const HIGHLIGHTS = [
  { icon: Blinds, text: "Elk gordijn in beeld, per locatie, verdieping en ruimte" },
  { icon: CalendarCheck, text: "Onderhoud gepland volgens de afdelingsfrequentie" },
  { icon: ShieldCheck, text: "Rapportages met wastemperatuur en brandklasse" },
  { icon: Leaf, text: "Direct inzicht in uw duurzaamheidsbesparing" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // a real <form> submit: Enter works in every field, and password managers recognise it
  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (error) {
      setError(
        error.code === "email_not_confirmed"
          ? "Je e-mailadres is nog niet bevestigd. Controleer je inbox."
          : "E-mailadres of wachtwoord is onjuist.",
      );
      setLoading(false);
      return;
    }

    // keep the spinner on while the dashboard loads
    router.replace("/curtains/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh bg-slate-50">
      {/* left: photo panel (desktop only) */}
      <aside className="relative hidden w-[46%] max-w-3xl overflow-hidden bg-slate-900 lg:block">
        <img src="/bg.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        {/* neutral fade from the bottom only: the photo keeps its own colours,
            the text area gets just enough contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent"
        />

        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <div className="max-w-md">
            <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-white/95">
              Schone gordijnen, aantoonbaar.
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-white/65">
              Plan, registreer en rapporteer het onderhoud van al uw gordijnen, voor elke locatie.
            </p>

            <ul className="mt-8 space-y-2.5 border-t border-white/10 pt-6">
              {HIGHLIGHTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-white/75">
                  <Icon
                    strokeWidth={1.5}
                    className="h-4 w-4 shrink-0 text-white/50"
                    aria-hidden="true"
                  />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      {/* right: the form */}
      <main className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex justify-center">
            {/* replace with the CurtainControl logo file */}
            <img src="/fulllogo.png" alt="CurtainControl" className="h-16 w-auto object-contain" />
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-800">Inloggen</h2>
            <p className="mt-1 text-sm text-muted">Log in op CurtainControl om verder te gaan.</p>

            <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="px-0.5 text-sm font-semibold text-slate-700">
                  E-mailadres
                </label>
                <Input
                  id="email"
                  type="email"
                  icon={Mail}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="naam@bedrijf.nl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="px-0.5 text-sm font-semibold text-slate-700">
                  Wachtwoord
                </label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Wachtwoord verbergen" : "Wachtwoord tonen"}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {showPassword ? (
                      <EyeOff strokeWidth={1.75} className="h-4 w-4" />
                    ) : (
                      <Eye strokeWidth={1.75} className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm font-medium text-red-600"
                >
                  <CircleAlert
                    strokeWidth={2}
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {error}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                icon={LogIn}
                loading={loading}
                loadingText="Inloggen…"
                disabled={!email.trim() || !password}
                className="mt-2 w-full"
              >
                Inloggen
              </Button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-muted">
            Problemen met inloggen? Neem contact op met de beheerder van je organisatie.
          </p>
          <p className="mt-2 text-center text-[10px] font-bold tracking-widest text-slate-300 uppercase">
            Powered by Room360
          </p>
        </div>
      </main>
    </div>
  );
}
