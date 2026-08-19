"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { useAppStore } from "@/lib/store";

export function AuthSheet() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = searchParams.get("auth");
  const login = useAppStore((s) => s.login);
  const register = useAppStore((s) => s.register);

  const tabFromUrl: "login" | "register" =
    auth === "register" ? "register" : "login";
  const [tabOverride, setTabOverride] = useState<"login" | "register" | null>(
    null,
  );
  const [authForOverride, setAuthForOverride] = useState(auth);
  if (auth !== authForOverride) {
    setAuthForOverride(auth);
    setTabOverride(null);
  }
  const activeTab = tabOverride ?? tabFromUrl;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dob, setDob] = useState("");
  const [region, setRegion] = useState("");
  const [terms, setTerms] = useState(false);

  if (!auth || (auth !== "login" && auth !== "register")) {
    return null;
  }

  const close = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("auth");
    const qs = params.toString();
    router.push(
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const handle = email.split("@")[0] || "player";
    if (activeTab === "register") {
      register(handle, handle);
    } else {
      login(handle, handle);
    }
    close();
  };

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-50 bg-black/60"
        onClick={close}
        aria-label="Close account sheet"
      />
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col bg-surface px-7 py-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={close}
            className="text-xl text-text-muted hover:text-text"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <h2 className="text-2xl font-semibold">Account</h2>
        <p className="mt-1 text-sm text-text-muted">
          Sign in to move Gold Coins and redeem Dolphin Cash.
        </p>

        <div className="mt-4 flex rounded-sm border border-border bg-elevated p-0.5">
          {(["login", "register"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTabOverride(t)}
              className={cn(
                "flex-1 rounded-sm py-2 text-sm font-medium capitalize",
                activeTab === t
                  ? "bg-surface text-text"
                  : "text-text-muted hover:text-text",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-4 flex flex-1 flex-col gap-3"
        >
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {activeTab === "register" ? (
            <>
              <Input
                label="Date of birth"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
              <Input
                label="Region / state"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                required
              />
              <label className="flex items-start gap-2 text-xs text-text-muted">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  required
                  className="mt-0.5 accent-cta"
                />
                I agree to the Terms and Responsible Gaming policy.
              </label>
            </>
          ) : null}

          <Button type="submit" fullWidth className="mt-2">
            {activeTab === "login" ? "Login" : "Register"}
          </Button>

          {activeTab === "login" ? (
            <button
              type="button"
              className="text-left text-sm text-dolphin-teal"
            >
              Forgot password?
            </button>
          ) : null}

          <div className="mt-2 rounded-md border border-border bg-elevated p-3.5 text-sm">
            <p className="font-medium">New here?</p>
            <p className="text-dolphin-teal">250,000 GC + 25 DC on verify.</p>
            <p className="mt-1 text-xs text-text-muted">
              No purchase necessary. One welcome pack per person.
            </p>
          </div>

          <p className="mt-auto pt-6 text-xs text-text-muted">
            18+ only. By continuing you agree to the Terms and Responsible
            Gaming policy.
          </p>
        </form>
      </aside>
    </>
  );
}
