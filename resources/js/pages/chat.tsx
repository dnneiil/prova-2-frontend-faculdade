import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { ChatApp } from "../components/ChatApp"

createRoot(document.getElementById("root")!).render(
    <Page active="chat" title="Chat da sala">
        <ChatApp />
    </Page>
)
