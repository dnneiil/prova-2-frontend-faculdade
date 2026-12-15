import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { UsersApp } from "../components/UsersApp"

createRoot(document.getElementById("root")!).render(
    <Page active="users" title="Usuários">
        <UsersApp />
    </Page>
)
