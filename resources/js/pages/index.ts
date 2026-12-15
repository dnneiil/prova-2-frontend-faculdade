import { hasValidToken } from "../utils/auth"

// Raiz: com cookie válido vai para a lista; sem, para o login
window.location.replace(hasValidToken() ? "/users" : "/login")
