import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import { getMeApi, updateMeApi } from "../api/meApi"
import { useAxios } from "../hooks/useAxios"
import type { UserUpdate } from "../types/models"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "./Alert"
import { Loading } from "./Loading"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** V3: meu perfil. GET /me e PUT /me: quem sou eu vem do cookie, nunca da URL */
export function ProfileApp() {
    const { data: me, error: loadError, isLoading, setData } = useAxios(getMeApi, "me")
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const nameRef = useRef<HTMLInputElement>(null)

    // Quando o perfil chega: preenche o formulário e põe o foco no nome
    useEffect(() => {
        if (!me) {
            return
        }
        setName(me.name)
        setEmail(me.email)
        nameRef.current?.focus()
    }, [me])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setSuccess("")

        if (name.trim().length < 2 || !EMAIL_PATTERN.test(email)) {
            setError("Informe um nome e um e-mail válidos")
            nameRef.current?.focus()
            return
        }
        if (password && password.length < 6) {
            setError("A nova senha precisa ter ao menos 6 caracteres")
            return
        }

        const body: UserUpdate = { name: name.trim(), email, ...(password ? { password } : {}) }

        setError("")
        setIsSaving(true)
        try {
            setData(await updateMeApi(body))
            setPassword("")
            setSuccess("Perfil atualizado!")
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar"))
        }
        setIsSaving(false)
    }

    const handleCloseSuccess = () => setSuccess("")

    if (isLoading) {
        return <Loading />
    }

    if (loadError || !me) {
        return <Alert variant="danger" message={loadError || "Perfil não encontrado"} />
    }

    return (
        <div className="row g-4">
            <form className="col-lg-6 card card-body" onSubmit={handleSubmit} noValidate>
                <Alert variant="danger" message={error} />
                <Alert variant="success" message={success} onClose={handleCloseSuccess} />
                <label className="form-label" htmlFor="name">Nome</label>
                <input id="name" ref={nameRef} className="form-control mb-3" value={name} onChange={(event) => setName(event.target.value)} />
                <label className="form-label" htmlFor="email">E-mail</label>
                <input id="email" type="email" className="form-control mb-3" value={email} onChange={(event) => setEmail(event.target.value)} />
                <label className="form-label" htmlFor="password">Nova senha <small className="text-muted">(opcional)</small></label>
                <input id="password" type="password" className="form-control mb-3" value={password} onChange={(event) => setPassword(event.target.value)} />
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar"}</button>
            </form>
            <div className="col-lg-6">
                <div className="card card-body">
                    <h2 className="h6">Resumo</h2>
                    <p className="mb-1"><strong>Endereços:</strong> {me.addresses.length}</p>
                    <p className="mb-1"><strong>Cursos:</strong> {me.courses.map(({ name: courseName }) => courseName).join(", ") || "nenhum"}</p>
                    <p className="mb-0"><strong>Foto:</strong> {me.picture ?? "sem foto"}</p>
                </div>
            </div>
        </div>
    )
}
