import { logout } from "../utils/auth"

export type PageKey = "users" | "profile" | "picture" | "addresses" | "courses" | "enrollment" | "search" | "chat"

const LINKS: { key: PageKey; href: string; label: string }[] = [
    { key: "users", href: "/users", label: "Usuários" },
    { key: "profile", href: "/profile", label: "Meu perfil" },
    { key: "picture", href: "/picture", label: "Minha foto" },
    { key: "addresses", href: "/addresses", label: "Endereços" },
    { key: "courses", href: "/courses", label: "Cursos" },
    { key: "enrollment", href: "/enrollment", label: "Matrícula" },
    { key: "search", href: "/search", label: "Busca" },
    { key: "chat", href: "/chat", label: "Chat" }
]

type HeaderProps = { active: PageKey }

/** Menu comum a todas as páginas, com o botão de sair */
export function Header({ active }: HeaderProps) {
    const handleLogoutClick = () => logout()

    return (
        <header className="navbar navbar-expand bg-primary navbar-dark px-3 shadow-sm flex-wrap">
            <a className="navbar-brand fw-bold" href="/users">🎓 Faculdade</a>
            <nav className="navbar-nav flex-wrap me-auto">
                {LINKS.map(({ key, href, label }) => (
                    <a key={key} href={href} className={`nav-link ${key === active ? "active fw-bold" : ""}`}>{label}</a>
                ))}
            </nav>
            <button type="button" className="btn btn-light btn-sm" onClick={handleLogoutClick}>Sair</button>
        </header>
    )
}
