import type { ReactNode } from "react"
import { Header } from "./Header"
import type { PageKey } from "./Header"
import { hasValidToken, logout } from "../utils/auth"

type PageProps = { active: PageKey; title: string; children: ReactNode }

/** Sem token, sem tela: sem cookie válido (ausente ou expirado) volta ao login antes de renderizar */
export function Page({ active, title, children }: PageProps) {
    if (!hasValidToken()) {
        logout()
        return null
    }

    return (
        <div className="d-flex flex-column min-vh-100 bg-light">
            <Header active={active} />
            <main className="container py-4 flex-grow-1">
                <h1 className="h3 mb-4">{title}</h1>
                {children}
            </main>
            <footer className="text-center text-muted small py-3">Prova 2 · Frontend · UNIFAAT 2026.2</footer>
        </div>
    )
}
