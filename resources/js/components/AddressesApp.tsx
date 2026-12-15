import { useState } from "react"
import type { MouseEvent } from "react"
import { addressApi } from "../api/addressApi"
import { usePaginated } from "../hooks/usePaginated"
import type { Address, AddressCreate } from "../types/models"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "./Alert"
import { DataTable } from "./DataTable"
import type { Column } from "./DataTable"
import { EntityForm } from "./EntityForm"
import type { FieldConfig } from "./EntityForm"
import { Loading } from "./Loading"
import { Pagination } from "./Pagination"

const EMPTY: AddressCreate = { name: "", district: "", city: "" }

const FIELDS: FieldConfig<AddressCreate>[] = [
    { name: "name", label: "Rua e número" },
    { name: "district", label: "Bairro" },
    { name: "city", label: "Cidade" }
]

/** V5: meus endereços (1×N). Estado levantado: o item em edição vive aqui e desce para o formulário e a tabela */
export function AddressesApp() {
    const list = usePaginated<Address>((page, signal) => addressApi.list(page, 10, signal), "addresses")
    const [editing, setEditing] = useState<Address | null>(null)
    const [initial, setInitial] = useState<AddressCreate>(EMPTY)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const startEdit = (address: Address) => {
        const { name, district, city } = address
        setEditing(address)
        setInitial({ name, district, city })
        setSuccess("")
    }

    const handleCancel = () => {
        setEditing(null)
        setInitial({ ...EMPTY })
    }

    const handleSubmit = async (values: AddressCreate) => {
        setIsSaving(true)
        setError("")
        try {
            const saved = editing ? await addressApi.update(editing.id, values) : await addressApi.create(values)
            setSuccess(`Endereço "${saved.name}" salvo.`)
            handleCancel()
            list.refetch()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar"))
        }
        setIsSaving(false)
    }

    const handleDelete = async (address: Address) => {
        if (!window.confirm(`Excluir "${address.name}"?`)) {
            return
        }
        try {
            await addressApi.remove(address.id)
            setSuccess("Endereço excluído.")
            list.refetch()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível excluir"))
        }
    }

    const findClicked = (event: MouseEvent<HTMLButtonElement>): Address | undefined =>
        list.items.find(({ id }) => id === Number(event.currentTarget.dataset.id))

    const handleEditClick = (event: MouseEvent<HTMLButtonElement>) => {
        const address = findClicked(event)
        if (!address) {
            return
        }
        startEdit(address)
    }

    const handleDeleteClick = (event: MouseEvent<HTMLButtonElement>) => {
        const address = findClicked(event)
        if (!address) {
            return
        }
        handleDelete(address)
    }

    const handleCloseError = () => setError("")
    const handleCloseSuccess = () => setSuccess("")

    const columns: Column<Address>[] = [
        { header: "Rua", render: ({ name }) => name },
        { header: "Bairro", render: ({ district }) => district },
        { header: "Cidade", render: ({ city }) => city },
        {
            header: "Ações",
            render: (address) => (
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-sm btn-outline-primary" data-id={address.id} onClick={handleEditClick}>Editar</button>
                    <button type="button" className="btn btn-sm btn-outline-danger" data-id={address.id} onClick={handleDeleteClick}>Excluir</button>
                </div>
            )
        }
    ]

    return (
        <div className="row g-4">
            <div className="col-lg-4">
                <h2 className="h6">{editing ? `Editando #${editing.id}` : "Novo endereço"}</h2>
                <EntityForm fields={FIELDS} initial={initial} submitLabel={editing ? "Salvar alterações" : "Adicionar"} isSaving={isSaving} onSubmit={handleSubmit} onCancel={editing ? handleCancel : undefined} />
            </div>
            <div className="col-lg-8 d-flex flex-column gap-3">
                <Alert variant="danger" message={error || list.error} onClose={handleCloseError} />
                <Alert variant="success" message={success} onClose={handleCloseSuccess} />
                <Pagination page={list.page} total={list.result?.total ?? 0} isPreviousAvailable={list.isPreviousAvailable} isNextAvailable={list.isNextAvailable} onPrevious={list.goPrevious} onNext={list.goNext} />
                {list.isLoading && <Loading />}
                {!list.isLoading && <DataTable items={list.items} columns={columns} emptyMessage="Você ainda não tem endereços." />}
            </div>
        </div>
    )
}
