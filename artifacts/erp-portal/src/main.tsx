import { createRoot } from "react-dom/client";
import { setBaseUrl } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

// Point every API call at the /api prefix served by the API server artifact
setBaseUrl("/api");

createRoot(document.getElementById("root")!).render(<App />);
