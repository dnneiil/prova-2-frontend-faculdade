import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Varre uma pasta (e as subpastas) e importa o export default de cada .js.
 * Base dos 4 loaders: o entrypoint não conhece nenhuma unidade; unidade nova = arquivo novo.
 */
export async function loadModules(folder) {
    const entries = await fs.readdir(folder, { withFileTypes: true })
    const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name))
    const units = []

    for (const entry of sorted) {
        const fullPath = path.join(folder, entry.name)

        if (entry.isDirectory()) {
            units.push(...await loadModules(fullPath))
            continue
        }

        if (!entry.name.endsWith('.js')) {
            continue
        }

        const module = await import(pathToFileURL(fullPath).href)

        if (!module.default || typeof module.default.handle !== 'function') {
            continue
        }

        units.push({ ...module.default, file: fullPath })
    }

    return units
}

/** Monta o mapa name → unidade e recusa nome repetido */
export function indexByName(units, kind) {
    const map = {}

    for (const unit of units) {
        if (map[unit.name]) {
            throw new Error(`${kind} duplicado: ${unit.name} (${unit.file})`)
        }
        map[unit.name] = unit
    }

    return map
}
