import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { EnrollmentApp } from "../components/EnrollmentApp"

createRoot(document.getElementById("root")!).render(
    <Page active="enrollment" title="Minha matrícula">
        <EnrollmentApp />
    </Page>
)
