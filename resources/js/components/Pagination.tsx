type PaginationProps = {
    page: number
    total: number
    hasPrevious: boolean
    hasNext: boolean
    onPrevious: () => void
    onNext: () => void
}

export function Pagination({ page, total, hasPrevious, hasNext, onPrevious, onNext }: PaginationProps) {
    return (
        <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={!hasPrevious} onClick={onPrevious}>« Anterior</button>
            <span className="small text-muted">Página {page} · {total} registros</span>
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={!hasNext} onClick={onNext}>Próxima »</button>
        </div>
    )
}
