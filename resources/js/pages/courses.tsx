import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { CoursesApp } from "../components/CoursesApp"

createRoot(document.getElementById("root")!).render(
    <Page active="courses" title="Cursos">
        <CoursesApp />
    </Page>
)
