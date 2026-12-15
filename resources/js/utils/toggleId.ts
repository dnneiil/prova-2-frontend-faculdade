/** Marca/desmarca um id numa lista (as caixas de seleção da matrícula) */
export const toggleId = (selectedIds: number[], id: number): number[] => {
    const isSelected = selectedIds.includes(id)
    if (isSelected) {
        return selectedIds.filter((current) => current !== id)
    }
    return [...selectedIds, id]
}
