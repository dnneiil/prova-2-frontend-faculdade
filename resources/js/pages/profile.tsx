import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { ProfileApp } from "../components/ProfileApp"

createRoot(document.getElementById("root")!).render(
    <Page active="profile" title="Meu perfil">
        <ProfileApp />
    </Page>
)
