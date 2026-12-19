import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Status = "parked" | "active" | "done";

interface Idea {
  id: string;
  title: string;
  status: Status;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { message?: string }
      | null;
    throw new Error(body?.message || `Request failed (${response.status}).`);
  }

  return response.json() as Promise<T>;
}

export default function App() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  async function loadIdeas() {
    try {
      setIdeas(await request<Idea[]>("/api/ideas"));
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load ideas.");
    }
  }

  useEffect(() => {
    void loadIdeas();
  }, []);

  async function submitIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await request<Idea>("/api/ideas", {
        method: "POST",
        body: JSON.stringify({ title }),
      });
      setTitle("");
      await loadIdeas();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add idea.");
    }
  }

  async function updateIdea(id: string, action: "start" | "finish") {
    try {
      await request<Idea>(`/api/ideas/${id}/${action}`, { method: "POST" });
      await loadIdeas();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update idea.");
    }
  }

  const activeIdea = ideas.find((idea) => idea.status === "active");
  const parkedIdeas = ideas.filter((idea) => idea.status === "parked");
  const doneIdeas = ideas.filter((idea) => idea.status === "done");

  return (
    <main className="page">
      <header className="intro">
        <p className="eyebrow">MAKE SPACE FOR WHAT MATTERS</p>
        <h1>Idea Parking Lot</h1>
        <p className="subtitle">Park the ideas. Focus on one at a time.</p>
      </header>

      <form className="add-form" onSubmit={submitIdea}>
        <label className="visually-hidden" htmlFor="idea-title">
          New idea
        </label>
        <input
          id="idea-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What’s on your mind?"
          required
        />
        <button type="submit">Park idea</button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="section focus-section">
        <div className="section-heading">
          <p className="eyebrow">YOUR FOCUS</p>
          <h2>Now working on</h2>
        </div>
        {activeIdea ? (
          <div className="active-card">
            <p>{activeIdea.title}</p>
            <button
              className="button-secondary"
              onClick={() => void updateIdea(activeIdea.id, "finish")}
            >
              Finish
            </button>
          </div>
        ) : (
          <p className="empty-state">Nothing active. Pick an idea to get started.</p>
        )}
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">UP NEXT</p>
          <h2>Parking lot <span className="count">{parkedIdeas.length}</span></h2>
        </div>
        {parkedIdeas.length ? (
          <ul className="idea-list">
            {parkedIdeas.map((idea) => (
              <li className="idea-row" key={idea.id}>
                <span>{idea.title}</span>
                <button
                  className="button-text"
                  disabled={Boolean(activeIdea)}
                  onClick={() => void updateIdea(idea.id, "start")}
                >
                  Start
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">Your parking lot is empty.</p>
        )}
      </section>

      <section className="section done-section">
        <div className="section-heading">
          <p className="eyebrow">LOOK AT YOU GO</p>
          <h2>Done <span className="count">{doneIdeas.length}</span></h2>
        </div>
        {doneIdeas.length ? (
          <ul className="idea-list done-list">
            {doneIdeas.map((idea) => (
              <li className="idea-row" key={idea.id}>
                <span>{idea.title}</span>
                <span className="done-mark" aria-label="Done">✓</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">Finished ideas will land here.</p>
        )}
      </section>
    </main>
  );
}
