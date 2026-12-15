import type { ReactNode } from "react"
import type { WithId } from "../types/api"

/** Uma coluna: o título e como mostrar a célula a partir do item */
export type Column<T> = {
    header: string
    render: (item: T) => ReactNode
}

type DataTableProps<T extends WithId> = {
    items: T[]
    columns: Column<T>[]
    emptyMessage?: string
}

/** Componente genérico: a mesma tabela tipada serve usuários, cursos, endereços... */
export function DataTable<T extends WithId>({ items, columns, emptyMessage = "Nada por aqui ainda." }: DataTableProps<T>) {
    if (items.length === 0) {
        return <p className="text-muted">{emptyMessage}</p>
    }

    return (
        <div className="table-responsive">
            <table className="table table-hover align-middle bg-white">
                <thead>
                    <tr>{columns.map(({ header }) => <th key={header}>{header}</th>)}</tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <tr key={item.id}>
                            {columns.map(({ header, render }) => <td key={header}>{render(item)}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
