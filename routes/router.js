import express, { Router } from 'express'
import fileUpload from 'express-fileupload'
import meRouter from './meRouter.js'
import courseRouter from './courseRouter.js'
import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import InternalOnlyMiddleware from '../app/Http/Middlewares/InternalOnlyMiddleware.js'
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import ErrorHandlerMiddleware from '../app/Http/Middlewares/ErrorHandlerMiddleware.js'
import MetricsController from '../app/Http/Controllers/MetricsController.js'
import NotFoundController from '../app/Http/Controllers/NotFoundController.js'
import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import CreateUserController from '../app/Http/Controllers/User/CreateUserController.js'
import ListUserController from '../app/Http/Controllers/User/ListUserController.js'
import SearchUserController from '../app/Http/Controllers/Search/SearchUserController.js'

/**
 * Rotas da API. Não há prefixo /api aqui: o Nginx recebe /api/... do navegador, tira o prefixo e repassa.
 */
const router = Router()

// Mede toda requisição (método, rota, status)
router.use(MetricsMiddleware)

// Só a rede interna (o Prometheus, pela data-network)
router.get('/metrics', InternalOnlyMiddleware, MetricsController)

router.use(ParseCookiesMiddleware)
router.use(express.json({ limit: '1mb' }))
router.use(express.urlencoded({ extended: true }))
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 } }))

// ── Públicas: as duas únicas rotas sem token ──
router.post('/login', LoginController)
router.post('/users', CreateUserController)

// ── Daqui para baixo, tudo exige o cookie auth_token (um único AuthMiddleware) ──
router.use(AuthMiddleware)

router.get('/users', ListUserController)
router.use('/me', meRouter)
router.use('/courses', courseRouter)
router.get('/search/users', SearchUserController)

router.use(NotFoundController)
router.use(ErrorHandlerMiddleware)

export default router
