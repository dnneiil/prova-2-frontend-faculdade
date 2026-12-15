import "../../css/app.css"
import { createRoot } from "react-dom/client"
import { Page } from "../components/Page"
import { AddressesApp } from "../components/AddressesApp"

createRoot(document.getElementById("root")!).render(
    <Page active="addresses" title="Meus endereços">
        <AddressesApp />
    </Page>
)
