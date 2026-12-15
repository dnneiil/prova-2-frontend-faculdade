import { listUsersApi } from "../api/userApi"
import { usePaginated } from "../hooks/usePaginated"
import type { User } from "../types/models"
import { Alert } from "./Alert"
import { CacheBadge } from "./CacheBadge"
import { DataTable } from "./DataTable"
import type { Column } from "./DataTable"
import { Loading } from "./Loading"
import { Pagination } from "./Pagination"

const COLUMNS: Column<User>[] = [
    { header: "#", render: ({ id }) => id },
    { header: "Nome", render: ({ name }) => name },
    { header: "E-mail", render: ({ email }) => email },
    { header: "Foto", render: ({ picture }) => (picture ? "📷" : "—") }
]

/** V2: diretório de usuários, paginado, com o selo HIT/MISS do cache */
export function UsersApp() {
    const { items, result, cache, error, isLoading, page, isNextAvailable, isPreviousAvailable, goNext, goPrevious } =
        usePaginated<User>((pageNumber, signal) => listUsersApi(pageNumber, 10, signal), "users")

    return (
        <section className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <Pagination page={page} total={result?.total ?? 0} isPreviousAvailable={isPreviousAvailable} isNextAvailable={isNextAvailable} onPrevious={goPrevious} onNext={goNext} />
                <CacheBadge cache={cache} />
            </div>
            <Alert variant="danger" message={error} />
            {isLoading && <Loading />}
            {!isLoading && !error && <DataTable items={items} columns={COLUMNS} emptyMessage="Nenhum usuário cadastrado." />}
        </section>
    )
}
