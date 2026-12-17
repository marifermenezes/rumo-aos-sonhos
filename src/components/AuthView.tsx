import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { sb } from "../lib/supabase";
import type { ThemeConfig } from "../types/app";
import { MascotArt } from "./Icons";

export function AuthView({
  theme,
  onLogin,
}: {
  theme: ThemeConfig;
  onLogin: (user: User) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean }>({ text: "", ok: false });

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!sb) return;
    setMsg({ text: "Entrando…", ok: true });
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      setMsg({
        text: error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message,
        ok: false,
      });
      return;
    }
    if (data.user) onLogin(data.user);
  }

  async function handleSignup() {
    if (!sb) return;
    if (!email || password.length < 6) {
      setMsg({ text: "Preencha um e-mail válido e senha com no mínimo 6 caracteres.", ok: false });
      return;
    }
    setMsg({ text: "Criando conta…", ok: true });
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) {
      setMsg({ text: error.message, ok: false });
      return;
    }
    if (data.session && data.user) {
      onLogin(data.user);
    } else {
      setMsg({ text: "Conta criada! Confirme o e-mail que enviamos e depois entre.", ok: true });
    }
  }

  return (
    <div className="authwrap">
      <form className="card authcard" onSubmit={handleLogin}>
        <MascotArt mascot={theme.mascot} mascotImage={theme.mascotImage} />
        <h2>Rumo aos Sonhos</h2>
        <p className="muted auth-sub">Entre para guardar sua evolução na nuvem.</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome (só no cadastro)"
          autoComplete="name"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail"
          required
          autoComplete="email"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha (mín. 6 caracteres)"
          minLength={6}
          required
          autoComplete="current-password"
        />
        <p className={`authmsg${msg.ok ? " ok" : ""}`}>{msg.text}</p>
        <button className="primary" type="submit">Entrar</button>
        <button className="ghost" type="button" onClick={handleSignup}>Criar conta</button>
      </form>
    </div>
  );
}
