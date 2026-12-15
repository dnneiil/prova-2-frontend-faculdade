import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { SearchApp } from "../components/SearchApp"

createRoot(document.getElementById("root")!).render(
    <Page active="search" title="Busca de usuários">
        <SearchApp />
    </Page>
)
