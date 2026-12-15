import { useState } from "react"
import type { FormEvent, MouseEvent } from "react"
import { loginApi, registerApi } from "../api/authApi"
import { saveToken } from "../utils/auth"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "./Alert"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** V1: login e cadastro. O token vai para o cookie auth_token e a tela segue para a lista */
export function LoginApp() {
    const [isRegister, setIsRegister] = useState(false)
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const validate = (): string => {
        if (isRegister && name.trim().length < 2) {
            return "Informe o seu nome"
        }
        if (!EMAIL_PATTERN.test(email)) {
            return "Informe um e-mail válido"
        }
        if (password.length < 6) {
            return "A senha precisa ter ao menos 6 caracteres"
        }
        return ""
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const problem = validate()
        setError(problem)
        if (problem) {
            return
        }

        setIsLoading(true)
        try {
            if (isRegister) {
                await registerApi({ name: name.trim(), email, password })
            }
            const { token, expiresIn } = await loginApi({ email, password })
            saveToken(token, expiresIn)
            window.location.href = "/users"
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível entrar"))
            setIsLoading(false)
        }
    }

    const handleToggleModeClick = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        setIsRegister((current) => !current)
        setError("")
    }

    const handleCloseError = () => setError("")

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
            <form className="card shadow-sm p-4" style={{ width: "min(420px, 92vw)" }} onSubmit={handleSubmit} noValidate>
                <h1 className="h4 mb-3 text-center">🎓 {isRegister ? "Criar conta" : "Entrar"}</h1>
                <Alert variant="danger" message={error} onClose={handleCloseError} />

                {isRegister && (
                    <div className="mb-3">
                        <label className="form-label" htmlFor="name">Nome</label>
                        <input id="name" className="form-control" value={name} onChange={(event) => setName(event.target.value)} autoFocus />
                    </div>
                )}
                <div className="mb-3">
                    <label className="form-label" htmlFor="email">E-mail</label>
                    <input id="email" type="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} autoFocus={!isRegister} />
                </div>
                <div className="mb-3">
                    <label className="form-label" htmlFor="password">Senha</label>
                    <input id="password" type="password" className="form-control" value={password} onChange={(event) => setPassword(event.target.value)} />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={isLoading}>
                    {isLoading ? "Aguarde..." : (isRegister ? "Cadastrar e entrar" : "Entrar")}
                </button>
                <p className="text-center mt-3 mb-0 small">
                    <a href="#" onClick={handleToggleModeClick}>{isRegister ? "Já tenho conta: entrar" : "Não tem conta? Criar conta"}</a>
                </p>
            </form>
        </div>
    )
}
