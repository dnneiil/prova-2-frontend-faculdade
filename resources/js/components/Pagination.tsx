type PaginationProps = {
    page: number
    total: number
    isPreviousAvailable: boolean
    isNextAvailable: boolean
    onPrevious: () => void
    onNext: () => void
}

export function Pagination({ page, total, isPreviousAvailable, isNextAvailable, onPrevious, onNext }: PaginationProps) {
    return (
        <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={!isPreviousAvailable} onClick={onPrevious}>« Anterior</button>
            <span className="small text-muted">Página {page} · {total} registros</span>
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={!isNextAvailable} onClick={onNext}>Próxima »</button>
        </div>
    )
}
