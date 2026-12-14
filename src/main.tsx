import { createRoot } from "react-dom/client";
import "./fonts";
import "./styles/base.css";
import "./styles/shelf.css";
import "./styles/sections.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<App />);
