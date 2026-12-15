import { useState } from "react"
import type { MouseEvent } from "react"
import { courseApi } from "../api/courseApi"
import { usePaginated } from "../hooks/usePaginated"
import type { Course, CourseCreate } from "../types/models"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "./Alert"
import { CacheBadge } from "./CacheBadge"
import { DataTable } from "./DataTable"
import type { Column } from "./DataTable"
import { EntityForm } from "./EntityForm"
import type { FieldConfig } from "./EntityForm"
import { Loading } from "./Loading"
import { Pagination } from "./Pagination"

const EMPTY: CourseCreate = { name: "", professor: "" }

const FIELDS: FieldConfig<CourseCreate>[] = [
    { name: "name", label: "Nome do curso" },
    { name: "professor", label: "Professor" }
]

/** V6: CRUD de cursos. Reaproveita o mesmo hook (usePaginated) e os mesmos componentes (EntityForm, DataTable) da V5 */
export function CoursesApp() {
    const list = usePaginated<Course>((page, signal) => courseApi.list(page, 10, signal), "courses")
    const [editing, setEditing] = useState<Course | null>(null)
    const [initial, setInitial] = useState<CourseCreate>(EMPTY)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const resetForm = () => {
        setEditing(null)
        setInitial({ ...EMPTY })
    }

    const handleSubmit = async (values: CourseCreate) => {
        setIsSaving(true)
        setError("")
        try {
            const saved = editing ? await courseApi.update(editing.id, values) : await courseApi.create(values)
            setSuccess(`Curso "${saved.name}" salvo.`)
            resetForm()
            list.refetch()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar"))
        }
        setIsSaving(false)
    }

    const findClicked = (event: MouseEvent<HTMLButtonElement>): Course | undefined =>
        list.items.find(({ id }) => id === Number(event.currentTarget.dataset.id))

    const handleEditClick = (event: MouseEvent<HTMLButtonElement>) => {
        const course = findClicked(event)
        if (!course) {
            return
        }
        const { name, professor } = course
        setEditing(course)
        setInitial({ name, professor })
        setSuccess("")
    }

    const handleDeleteClick = async (event: MouseEvent<HTMLButtonElement>) => {
        const course = findClicked(event)
        if (!course || !window.confirm(`Excluir o curso "${course.name}"? As matrículas e o chat dele também serão apagados.`)) {
            return
        }
        try {
            await courseApi.remove(course.id)
            setSuccess("Curso excluído.")
            list.refetch()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível excluir"))
        }
    }

    const handleCloseError = () => setError("")
    const handleCloseSuccess = () => setSuccess("")

    const columns: Column<Course>[] = [
        { header: "#", render: ({ id }) => id },
        { header: "Curso", render: ({ name }) => name },
        { header: "Professor", render: ({ professor }) => professor },
        {
            header: "Ações",
            render: ({ id }) => (
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-sm btn-outline-primary" data-id={id} onClick={handleEditClick}>Editar</button>
                    <button type="button" className="btn btn-sm btn-outline-danger" data-id={id} onClick={handleDeleteClick}>Excluir</button>
                </div>
            )
        }
    ]

    return (
        <div className="row g-4">
            <div className="col-lg-4">
                <h2 className="h6">{editing ? `Editando #${editing.id}` : "Novo curso"}</h2>
                <EntityForm fields={FIELDS} initial={initial} submitLabel={editing ? "Salvar alterações" : "Criar curso"} isSaving={isSaving} onSubmit={handleSubmit} onCancel={editing ? resetForm : undefined} />
            </div>
            <div className="col-lg-8 d-flex flex-column gap-3">
                <Alert variant="danger" message={error || list.error} onClose={handleCloseError} />
                <Alert variant="success" message={success} onClose={handleCloseSuccess} />
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <Pagination page={list.page} total={list.result?.total ?? 0} isPreviousAvailable={list.isPreviousAvailable} isNextAvailable={list.isNextAvailable} onPrevious={list.goPrevious} onNext={list.goNext} />
                    <CacheBadge cache={list.cache} />
                </div>
                {list.isLoading && <Loading />}
                {!list.isLoading && <DataTable items={list.items} columns={columns} emptyMessage="Nenhum curso cadastrado." />}
            </div>
        </div>
    )
}
