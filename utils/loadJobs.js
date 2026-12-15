import { loadModules, indexByName } from './loadModules.js'

/** app/Jobs → { SaveMessageJob: Job, SyncElasticJob: Job } */
export default async function loadJobs(jobsPath) {
    return indexByName(await loadModules(jobsPath), 'Job')
}
