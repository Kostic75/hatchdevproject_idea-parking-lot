import cors from "cors";
import express from "express";
import { randomUUID } from "node:crypto";

type Status = "parked" | "active" | "done";

interface Idea {
  id: string;
  title: string;
  status: Status;
}

const app = express();
const port = Number(process.env.PORT) || 3000;
const ideas: Idea[] = [];

app.use(
  cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:5173" }),
);
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/ideas", (_request, response) => {
  response.json(ideas);
});

app.post("/api/ideas", (request, response) => {
  const title =
    typeof request.body?.title === "string" ? request.body.title.trim() : "";

  if (!title) {
    response.status(400).json({ message: "Title is required." });
    return;
  }

  const idea: Idea = { id: randomUUID(), title, status: "parked" };
  ideas.push(idea);
  response.status(201).json(idea);
});

app.post("/api/ideas/:id/start", (request, response) => {
  const idea = ideas.find(({ id }) => id === request.params.id);
  if (!idea) {
    response.status(404).json({ message: "Idea not found." });
    return;
  }
  if (idea.status !== "parked") {
    response.status(400).json({ message: "Only parked ideas can be started." });
    return;
  }
  if (ideas.some(({ status }) => status === "active")) {
    response.status(409).json({ message: "Finish the active idea first." });
    return;
  }

  idea.status = "active";
  response.json(idea);
});

app.post("/api/ideas/:id/finish", (request, response) => {
  const idea = ideas.find(({ id }) => id === request.params.id);
  if (!idea) {
    response.status(404).json({ message: "Idea not found." });
    return;
  }
  if (idea.status !== "active") {
    response.status(400).json({ message: "Only the active idea can be finished." });
    return;
  }

  idea.status = "done";
  response.json(idea);
});

app.listen(port, () => {
  console.log(`Idea Parking Lot API listening on port ${port}`);
});
