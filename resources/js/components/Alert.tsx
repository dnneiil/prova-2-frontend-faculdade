type AlertProps = {
    variant: "success" | "danger" | "warning" | "info"
    message: string
    onClose?: () => void
}

export function Alert({ variant, message, onClose }: AlertProps) {
    if (!message) {
        return null
    }

    return (
        <div className={`alert alert-${variant} d-flex justify-content-between align-items-center`} role="alert">
            <span>{message}</span>
            {onClose && <button type="button" className="btn-close" aria-label="Fechar" onClick={onClose}></button>}
        </div>
    )
}
