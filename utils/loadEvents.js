import { loadModules, indexByName } from './loadModules.js'

/** app/Events (com subpastas por domínio) → { 'chat:join': Event, ... } */
export default async function loadEvents(eventsPath) {
    return indexByName(await loadModules(eventsPath), 'Event')
}
