import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { PictureApp } from "../components/PictureApp"

createRoot(document.getElementById("root")!).render(
    <Page active="picture" title="Minha foto">
        <PictureApp />
    </Page>
)
