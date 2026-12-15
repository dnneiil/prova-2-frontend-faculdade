import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"

export type FieldConfig<TForm> = {
    name: keyof TForm & string
    label: string
    maxLength?: number
}

type EntityFormProps<TForm extends Record<string, string>> = {
    fields: FieldConfig<TForm>[]
    initial: TForm
    submitLabel: string
    isSaving: boolean
    onSubmit: (values: TForm) => void
    onCancel?: () => void
}

/**
 * Formulário controlado GENÉRICO: endereços e cursos usam o mesmo componente.
 * Valida antes de enviar (todo campo obrigatório) e põe o foco no primeiro campo (useRef).
 */
export function EntityForm<TForm extends Record<string, string>>({ fields, initial, submitLabel, isSaving, onSubmit, onCancel }: EntityFormProps<TForm>) {
    const [values, setValues] = useState<TForm>(initial)
    const [error, setError] = useState("")
    const firstInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        setValues(initial)
        setError("")
        firstInputRef.current?.focus()
    }, [initial])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setValues((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const missing = fields.filter(({ name }) => !values[name]?.trim()).map(({ label }) => label)

        if (missing.length > 0) {
            setError(`Preencha: ${missing.join(", ")}`)
            firstInputRef.current?.focus()
            return
        }

        setError("")
        onSubmit(values)
    }

    return (
        <form className="card card-body d-flex flex-column gap-2" onSubmit={handleSubmit} noValidate>
            {fields.map(({ name, label, maxLength = 255 }, index) => (
                <div key={name}>
                    <label className="form-label mb-1" htmlFor={`field-${name}`}>{label}</label>
                    <input
                        id={`field-${name}`}
                        name={name}
                        className="form-control"
                        value={values[name] ?? ""}
                        maxLength={maxLength}
                        onChange={handleChange}
                        ref={index === 0 ? firstInputRef : undefined}
                    />
                </div>
            ))}
            {error && <div className="text-danger small">{error}</div>}
            <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Salvando..." : submitLabel}</button>
                {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
            </div>
        </form>
    )
}
