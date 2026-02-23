import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import styles from "./AdminLayout.module.css";

const fetcher = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Nao autorizado");
  return res.json();
};

const menuItems = [
  { href: "/admin/dashboard", label: "Dashboard", icone: "📊" },
  { href: "/admin/clientes", label: "Clientes", icone: "👥" },
  { href: "/admin/veiculos", label: "Veiculos", icone: "🚗" },
  { href: "/admin/checklist", label: "Checklist", icone: "✅" },
  { href: "/admin/ordens", label: "Ordens", icone: "📋" },
];

export default function AdminLayout({ children, titulo }) {
  const router = useRouter();
  const [sidebarAberta, setSidebarAberta] = useState(false);

  const { data: usuario, error } = useSWR("/api/v1/sessions/me", fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  useEffect(() => {
    if (error) {
      router.push("/admin");
    }
  }, [error, router]);

  async function handleLogout() {
    try {
      await fetch("/api/v1/sessions", { method: "DELETE" });
      router.push("/admin");
    } catch (e) {
      console.error("Erro ao fazer logout:", e);
    }
  }

  if (error) {
    return null;
  }

  if (!usuario) {
    return (
      <div className={styles.loading}>
        <span>Carregando...</span>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <aside
        className={`${styles.sidebar} ${sidebarAberta ? styles.sidebarAberta : ""}`}
      >
        <div className={styles.sidebarHeader}>
          <img
            src="/images/logo-servicheck.svg"
            alt="ServiCheck"
            className={styles.logo}
          />
          <button
            type="button"
            className={styles.fecharSidebar}
            onClick={() => setSidebarAberta(false)}
            aria-label="Fechar menu"
          >
            ×
          </button>
        </div>

        <nav className={styles.nav}>
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${router.pathname.startsWith(item.href) ? styles.navItemAtivo : ""}`}
              onClick={() => setSidebarAberta(false)}
            >
              <span className={styles.navIcone}>{item.icone}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.usuario}>
            <span className={styles.usuarioNome}>{usuario.username}</span>
            <span className={styles.usuarioEmail}>{usuario.email}</span>
          </div>
          <button
            type="button"
            className={styles.logout}
            onClick={handleLogout}
          >
            Sair
          </button>
        </div>
      </aside>

      {/* Overlay mobile */}
      {sidebarAberta && (
        <div
          className={styles.overlay}
          onClick={() => setSidebarAberta(false)}
        />
      )}

      {/* Conteudo principal */}
      <main className={styles.main}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setSidebarAberta(true)}
            aria-label="Abrir menu"
          >
            ☰
          </button>
          <h1 className={styles.titulo}>{titulo}</h1>
        </header>

        <div className={styles.conteudo}>{children}</div>
      </main>
    </div>
  );
}
