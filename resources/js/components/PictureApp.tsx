import { useEffect, useRef, useState } from "react"
import type { ChangeEvent } from "react"
import { getPictureApi, uploadPictureApi } from "../api/meApi"
import { useAxios } from "../hooks/useAxios"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "./Alert"
import { Loading } from "./Loading"

const EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"]

/** Uma URL temporária para um Blob, revogada na limpeza do efeito */
function useObjectUrl(blob: Blob | null): string | null {
    const [url, setUrl] = useState<string | null>(null)

    useEffect(() => {
        if (!blob) {
            setUrl(null)
            return
        }
        const objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
        return () => URL.revokeObjectURL(objectUrl)
    }, [blob])

    return url
}

/** V4: minha foto. Preview antes de enviar, rejeita extensão inválida, envia e mostra a imagem salva */
export function PictureApp() {
    const [version, setVersion] = useState(0)
    const { data: current, error: loadError, isLoading } = useAxios(getPictureApi, `picture:${version}`)
    const [file, setFile] = useState<File | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isUploading, setIsUploading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const currentUrl = useObjectUrl(current)
    const previewUrl = useObjectUrl(file)

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const chosen = event.target.files?.[0] ?? null
        const extension = chosen?.name.split(".").pop()?.toLowerCase() ?? ""
        setSuccess("")

        if (chosen && !EXTENSIONS.includes(extension)) {
            setError(`Extensão inválida (.${extension}). Use: ${EXTENSIONS.join(", ")}`)
            setFile(null)
            event.target.value = ""
            return
        }

        setError("")
        setFile(chosen)
    }

    const handleChooseClick = () => inputRef.current?.click()

    const handleUploadClick = async () => {
        if (!file) {
            setError("Escolha uma imagem primeiro")
            return
        }
        setIsUploading(true)
        try {
            await uploadPictureApi(file)
            setFile(null)
            setSuccess("Foto enviada!")
            setVersion((value) => value + 1)
        } catch (err) {
            setError(getErrorMessage(err, "Falha ao enviar a imagem"))
        }
        if (inputRef.current) {
            inputRef.current.value = ""
        }
        setIsUploading(false)
    }

    return (
        <div className="row g-4">
            <div className="col-md-6">
                <div className="card card-body text-center">
                    <h2 className="h6">Foto atual</h2>
                    {isLoading && <Loading />}
                    <Alert variant="danger" message={loadError} />
                    {!isLoading && currentUrl && <img src={currentUrl} alt="Minha foto" className="img-fluid rounded mx-auto" style={{ maxHeight: 260 }} />}
                    {!isLoading && !loadError && !currentUrl && <p className="text-muted">Você ainda não tem foto.</p>}
                </div>
            </div>
            <div className="col-md-6">
                <div className="card card-body d-flex flex-column gap-3">
                    <h2 className="h6">Enviar nova foto</h2>
                    <Alert variant="danger" message={error} />
                    <Alert variant="success" message={success} />
                    <input ref={inputRef} type="file" accept={EXTENSIONS.map((ext) => `.${ext}`).join(",")} className="d-none" onChange={handleFileChange} />
                    <button type="button" className="btn btn-outline-primary" onClick={handleChooseClick}>Escolher imagem</button>
                    {previewUrl && <img src={previewUrl} alt="Pré-visualização" className="img-fluid rounded mx-auto" style={{ maxHeight: 200 }} />}
                    {file && <small className="text-muted">{file.name} · {(file.size / 1024).toFixed(0)} KB</small>}
                    <button type="button" className="btn btn-primary" disabled={!file || isUploading} onClick={handleUploadClick}>
                        {isUploading ? "Enviando..." : "Enviar"}
                    </button>
                </div>
            </div>
        </div>
    )
}
