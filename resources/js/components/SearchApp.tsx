import { useState } from "react"
import type { ChangeEvent } from "react"
import { searchUsersApi } from "../api/searchApi"
import { useAxios } from "../hooks/useAxios"
import { useDebounce } from "../hooks/useDebounce"
import type { UserSearchHit } from "../types/models"
import { Alert } from "./Alert"
import { DataTable } from "./DataTable"
import type { Column } from "./DataTable"
import { Loading } from "./Loading"

const COLUMNS: Column<UserSearchHit>[] = [
    { header: "#", render: ({ id }) => id },
    { header: "Nome", render: ({ name }) => name },
    { header: "E-mail", render: ({ email }) => email },
    { header: "Relevância", render: ({ score }) => score.toFixed(2) }
]

/** V8: busca no Elasticsearch, com debounce (~300 ms depois da última tecla). Tolera erro de digitação */
export function SearchApp() {
    const [term, setTerm] = useState("")
    const debounced = useDebounce(term.trim(), 300)
    const { data, error, isLoading } = useAxios(
        (signal) => searchUsersApi(debounced, 1, signal),
        debounced ? `search:${debounced}` : null
    )

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => setTerm(event.target.value)

    return (
        <div className="d-flex flex-column gap-3">
            <input className="form-control form-control-lg" placeholder="Nome ou e-mail (ex.: mariana duart)" value={term} onChange={handleChange} autoFocus />
            <Alert variant="danger" message={error} />
            {isLoading && <Loading label="Buscando..." />}
            {!debounced && <p className="text-muted">Digite para buscar.</p>}
            {debounced && !isLoading && data && (
                <>
                    <small className="text-muted">{data.total} resultado(s) para “{debounced}”</small>
                    <DataTable items={data.data} columns={COLUMNS} emptyMessage="Ninguém encontrado." />
                </>
            )}
        </div>
    )
}
