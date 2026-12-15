import { useEffect, useState } from "react"
import type { ChangeEvent } from "react"
import { courseApi } from "../api/courseApi"
import { getMyCoursesApi, setMyCoursesApi } from "../api/enrollmentApi"
import { useAxios } from "../hooks/useAxios"
import type { Course } from "../types/models"
import { getErrorMessage } from "../utils/getErrorMessage"
import { toggleId } from "../utils/toggleId"
import { Alert } from "./Alert"
import { Loading } from "./Loading"

type EnrollmentData = { courses: Course[]; mine: Course[] }

/** As duas chamadas são independentes: vão juntas, com Promise.all */
const loadEnrollment = async (signal: AbortSignal): Promise<EnrollmentData> => {
    const [page, mine] = await Promise.all([courseApi.list(1, 50, signal), getMyCoursesApi(signal)])
    return { courses: page.result.data, mine }
}

/** V7: minha matrícula (N×N). Caixas de seleção; "Salvar" envia o array de ids */
export function EnrollmentApp() {
    const { data, error: loadError, isLoading } = useAxios(loadEnrollment, "enrollment")
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        setSelectedIds(data?.mine.map(({ id }) => id) ?? [])
    }, [data])

    const handleToggle = (event: ChangeEvent<HTMLInputElement>) => {
        const courseId = Number(event.target.value)
        setSelectedIds((current) => toggleId(current, courseId))
        setSuccess("")
    }

    const handleSaveClick = async () => {
        setIsSaving(true)
        setError("")
        try {
            const mine = await setMyCoursesApi(selectedIds)
            setSelectedIds(mine.map(({ id }) => id))
            setSuccess(`Matrícula salva: ${mine.length} curso(s).`)
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar a matrícula"))
        }
        setIsSaving(false)
    }

    if (isLoading) {
        return <Loading />
    }

    if (loadError || !data) {
        return <Alert variant="danger" message={loadError || "Falha ao carregar os cursos"} />
    }

    return (
        <div className="card card-body d-flex flex-column gap-3">
            <Alert variant="danger" message={error} />
            <Alert variant="success" message={success} />
            <div className="row row-cols-1 row-cols-md-2 g-2">
                {data.courses.map(({ id, name, professor }) => (
                    <div key={id} className="col">
                        <label className="form-check border rounded p-3 ps-5 bg-white h-100">
                            <input className="form-check-input" type="checkbox" value={id} checked={selectedIds.includes(id)} onChange={handleToggle} />
                            <span className="form-check-label"><strong>{name}</strong><br /><small className="text-muted">{professor}</small></span>
                        </label>
                    </div>
                ))}
            </div>
            <div className="d-flex align-items-center gap-3">
                <button type="button" className="btn btn-primary" disabled={isSaving} onClick={handleSaveClick}>{isSaving ? "Salvando..." : "Salvar matrícula"}</button>
                <span className="text-muted small">{selectedIds.length} selecionado(s)</span>
            </div>
        </div>
    )
}
