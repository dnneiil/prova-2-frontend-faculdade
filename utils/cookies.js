/**
 * Lê o cabeçalho Cookie ("a=1; auth_token=xyz") e devolve { a: '1', auth_token: 'xyz' }.
 * Usado pelo ParseCookiesMiddleware (HTTP) e pelo handshake do websocket.
 */
export function parseCookies(header) {
    const cookies = {}

    for (const pair of String(header ?? '').split(';')) {
        const [rawName, ...rest] = pair.split('=')
        const name = rawName?.trim()

        if (!name) {
            continue
        }

        cookies[name] = decodeURIComponent(rest.join('=').trim())
    }

    return cookies
}

export const AUTH_COOKIE = 'auth_token'
