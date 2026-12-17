"use client";

import type { Session } from "@supabase/supabase-js";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase, supabaseConfigurado } from "@/lib/supabase";
import { Categorias, Configuracoes } from "./Ajustes";
import Produtos from "./Produtos";

export type Avisar = (texto: string, erro?: boolean) => void;

export const campo = "mt-1 w-full rounded-xl border border-navy/15 bg-white px-3 py-2.5 text-[15px] font-normal text-navy outline-none focus:border-laranja";
export const rotulo = "block text-sm font-semibold text-navy";

export default function Painel() {
  if (!supabaseConfigurado)
    return (
      <Moldura>
        <h1 className="font-display text-xl font-semibold text-navy">Painel ainda não configurado</h1>
        <p className="mt-2 text-grafite/80">
          Falta ligar o site ao Supabase. Siga o passo a passo em <code className="rounded bg-pla px-1">supabase/LEIA-ME.md</code>.
        </p>
      </Moldura>
    );
  return <ComLogin />;
}

function ComLogin() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined);
  const [recuperando, setRecuperando] = useState(false);
  const [admin, setAdmin] = useState<{ email: string; ok: boolean } | null>(null);

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data } = sb.auth.onAuthStateChange((evento, s) => {
      setSessao(s);
      if (evento === "PASSWORD_RECOVERY") setRecuperando(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sessao) return;
    let vivo = true;
    supabase()
      .rpc("is_admin")
      .then(({ data }) => vivo && setAdmin({ email: sessao.user.email ?? "", ok: data === true }));
    return () => {
      vivo = false;
    };
  }, [sessao]);

  if (sessao === undefined) return <Moldura>Carregando...</Moldura>;
  if (!sessao) return <Login />;
  if (recuperando) return <NovaSenha onPronto={() => setRecuperando(false)} />;
  if (!admin || admin.email !== (sessao.user.email ?? "")) return <Moldura>Carregando...</Moldura>;
  if (!admin.ok)
    return (
      <Moldura>
        <h1 className="font-display text-xl font-semibold text-navy">Esta conta não tem acesso</h1>
        <p className="mt-2 text-grafite/80">
          Você entrou como <strong>{sessao.user.email}</strong>, mas este e-mail não está cadastrado como dono da loja.
        </p>
        <button onClick={() => supabase().auth.signOut()} className="mt-5 rounded-full bg-navy px-5 py-2.5 font-semibold text-pla">
          Sair e entrar com outra conta
        </button>
      </Moldura>
    );
  return <Shell email={sessao.user.email ?? ""} />;
}

function Moldura({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-pla px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl shadow-navy/10 md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/logo-velix.jpg" alt="" width={44} height={44} className="rounded-full" />
          <span className="font-display text-lg font-semibold text-navy">Painel Velix 3D</span>
        </div>
        {children}
      </div>
    </main>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setMsg("");
    if (!email.trim() || !senha) return setErro("Preencha o e-mail e a senha.");
    setEnviando(true);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: senha });
    setEnviando(false);
    if (error)
      setErro(/invalid/i.test(error.message) ? "E-mail ou senha incorretos." : "Não foi possível entrar. Verifique a internet e tente de novo.");
  };

  const esqueci = async () => {
    setErro("");
    if (!email.trim()) return setErro("Escreva seu e-mail acima para receber o link de nova senha.");
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/painel/` });
    if (error) setErro("Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.");
    else setMsg("Enviamos um link para o seu e-mail. Abra o link neste aparelho para criar uma nova senha.");
  };

  return (
    <Moldura>
      <form onSubmit={entrar} noValidate className="space-y-4">
        <label className={rotulo}>
          E-mail
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
        </label>
        <label className={rotulo}>
          Senha
          <input type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} className={campo} />
        </label>
        {erro && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {erro}
          </p>
        )}
        {msg && (
          <p role="status" className="text-sm font-medium text-green-800">
            {msg}
          </p>
        )}
        <button disabled={enviando} className="w-full rounded-full bg-laranja py-3 font-bold text-navy disabled:opacity-60">
          {enviando ? "Entrando..." : "Entrar"}
        </button>
        <button type="button" onClick={esqueci} className="w-full text-center text-sm text-grafite/70 underline underline-offset-2">
          Esqueci minha senha
        </button>
      </form>
    </Moldura>
  );
}

function NovaSenha({ onPronto }: { onPronto: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (senha.length < 8) return setErro("Use pelo menos 8 caracteres.");
    const { error } = await supabase().auth.updateUser({ password: senha });
    if (error) setErro("Não foi possível trocar a senha. Peça um novo link e tente de novo.");
    else onPronto();
  };
  return (
    <Moldura>
      <form onSubmit={salvar} noValidate className="space-y-4">
        <h1 className="font-display text-lg font-semibold text-navy">Crie uma nova senha</h1>
        <label className={rotulo}>
          Nova senha
          <input type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} className={campo} />
        </label>
        {erro && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {erro}
          </p>
        )}
        <button className="w-full rounded-full bg-laranja py-3 font-bold text-navy">Salvar nova senha</button>
      </form>
    </Moldura>
  );
}

const ABAS = [
  { id: "produtos", label: "Produtos" },
  { id: "categorias", label: "Categorias" },
  { id: "config", label: "Configurações" },
] as const;

function Shell({ email }: { email: string }) {
  const [aba, setAba] = useState<(typeof ABAS)[number]["id"]>("produtos");
  const [toast, setToast] = useState<{ texto: string; erro: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const avisar = useCallback<Avisar>((texto, erro = false) => {
    setToast({ texto, erro });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), erro ? 7000 : 4000);
  }, []);

  return (
    <div className="min-h-dvh bg-pla">
      <header className="sticky top-0 z-30 bg-navy text-pla">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Image src="/logo-velix.jpg" alt="" width={36} height={36} className="rounded-full" />
            <div className="min-w-0">
              <p className="font-display text-[15px] font-semibold leading-tight">Painel</p>
              <p className="truncate text-xs text-pla/60">{email}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 text-sm font-semibold">
            <a href="/" target="_blank" rel="noreferrer" className="rounded-full px-3 py-1.5 hover:bg-white/10">
              Ver site
            </a>
            <button onClick={() => supabase().auth.signOut()} className="rounded-full px-3 py-1.5 hover:bg-white/10">
              Sair
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-4xl gap-1 px-4" aria-label="Seções do painel">
          {ABAS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAba(a.id)}
              aria-current={aba === a.id}
              className={`border-b-[3px] px-3 py-2.5 text-sm font-bold transition ${aba === a.id ? "border-laranja text-white" : "border-transparent text-pla/60 hover:text-pla"}`}
            >
              {a.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        {aba === "produtos" && <Produtos avisar={avisar} />}
        {aba === "categorias" && <Categorias avisar={avisar} />}
        {aba === "config" && <Configuracoes avisar={avisar} />}
      </main>

      <div
        role="status"
        aria-live="polite"
        className={`fixed inset-x-3 bottom-4 z-[60] mx-auto max-w-md rounded-2xl px-4 py-3 text-sm font-medium shadow-xl transition duration-300 ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        } ${toast?.erro ? "bg-red-700 text-white" : "bg-navy text-pla"}`}
      >
        {toast?.texto}
      </div>
    </div>
  );
}

// Chave liga/desliga acessível
export function Chave({ ligada, onChange, rotulo: r }: { ligada: boolean; onChange: () => void; rotulo: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligada}
      aria-label={r}
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${ligada ? "bg-[#1f9461]" : "bg-navy/20"}`}
    >
      <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${ligada ? "left-6" : "left-1"}`} />
    </button>
  );
}
