import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router"; //nav tussen paginas zonder full reload
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
//applicatie wordt hier gestart met root
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);
