import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createIndexedDbNotesRepository } from "./persistence/indexedDbNotesRepository";
import { Workspace } from "./ui/Workspace";
import "./styles.css";

const repository = createIndexedDbNotesRepository();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Workspace repository={repository} />
  </StrictMode>
);
