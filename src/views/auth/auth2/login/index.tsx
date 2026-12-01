import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, CalendarCheck2, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const benefits = [
  "See every WhatsApp booking in one place",
  "Keep customer conversations close at hand",
  "Build the appointment menu your customers use",
];

export default function PortalLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("demo@vinotech.com");
  const [password, setPassword] = useState("");

  const signIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate("/");
  };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,0.95fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#123b32] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -right-32 -top-32 size-[520px] rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-12 size-[280px] rounded-full border border-white/10" />
        <div className="relative flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-400 text-emerald-950"><MessageCircle className="size-5" /></span>
          <span className="text-lg font-semibold tracking-tight">Vino Tech</span>
        </div>

        <div className="relative max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-emerald-100">
            <span className="size-2 rounded-full bg-emerald-300" /> WhatsApp booking workspace
          </div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Turn every conversation into a confirmed appointment.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-emerald-100/75">
            A clear view of your bookings, customer messages, and the menu that powers your WhatsApp experience.
          </p>

          <div className="mt-9 space-y-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-3 text-sm text-emerald-50">
                <CheckCircle2 className="size-5 shrink-0 text-emerald-300" /> {benefit}
              </div>
            ))}
          </div>

          <Card className="mt-12 max-w-md border-white/10 bg-white/5 p-5 text-white shadow-none">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-200"><CalendarCheck2 className="size-5" /></span>
              <div><p className="text-sm font-medium">Your day, at a glance</p><p className="mt-1 text-xs text-emerald-100/70">Bookings and conversations, together.</p></div>
            </div>
          </Card>
        </div>

        <p className="relative text-xs text-emerald-100/60">A focused workspace for your business.</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white"><MessageCircle className="size-5" /></span>
            <span className="text-lg font-semibold">Vino Tech</span>
          </div>

          <div className="mb-8">
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><ShieldCheck className="size-6" /></div>
            <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to manage your business WhatsApp bookings.</p>
          </div>

          <form onSubmit={signIn} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="business-email">Work email</Label>
              <Input id="business-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="h-11" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="business-password">Password</Label>
                <span className="text-xs text-muted-foreground">Demo mode</span>
              </div>
              <Input id="business-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="h-11" />
            </div>
            <Button type="submit" className="h-11 w-full gap-2 bg-emerald-700 hover:bg-emerald-800">
              Sign in to your workspace <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
            <p className="text-xs font-semibold text-emerald-900">Mock portal access</p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-800/80">Use any valid email and password to enter. Authentication will be connected when the backend is ready.</p>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">By continuing, you agree to your business workspace terms.</p>
        </div>
      </section>
    </main>
  );
}
