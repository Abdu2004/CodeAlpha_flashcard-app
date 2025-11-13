import { useEffect, useState } from "react";
import "./App.css";

type Flashcard = { id: number; question: string; answer: string };

const STORAGE_KEY = "flashcards:v1";

function seedCards(): Flashcard[] {
  return [
    { id: 1, question: "What is React?", answer: "A JavaScript library for building UIs." },
    { id: 2, question: "What is a Hook?", answer: "A special function that lets you use React features." },
    { id: 3, question: "What is Vite?", answer: "A fast build tool for modern web projects." },
  ];
}

// styles moved to src/App.css

export default function App() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Flashcard[];
    } catch (_) {}
    return seedCards();
  });

  const [current, setCurrent] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  // page: 'home' or 'add'
  const [page, setPage] = useState<"home" | "add">("home");

  // form state for add / edit
  const [editingId, setEditingId] = useState<number | null>(null);
  const [qInput, setQInput] = useState("");
  const [aInput, setAInput] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(flashcards));
    } catch (_) {}
  }, [flashcards]);

  useEffect(() => {
    if (flashcards.length === 0) setCurrent(0);
    else if (current >= flashcards.length) setCurrent(flashcards.length - 1);
  }, [flashcards, current]);

  const nextCard = () => {
    setShowAnswer(false);
    setCurrent((prev) => (flashcards.length ? (prev + 1) % flashcards.length : 0));
  };

  const prevCard = () => {
    setShowAnswer(false);
    setCurrent((prev) => (flashcards.length ? (prev - 1 + flashcards.length) % flashcards.length : 0));
  };

  const startAdd = () => {
    setEditingId(null);
    setQInput("");
    setAInput("");
    setPage("add");
  };

  const startEditCurrent = () => {
    if (!flashcards.length) return;
    const card = flashcards[current];
    setEditingId(card.id);
    setQInput(card.question);
    setAInput(card.answer);
    setPage("add");
  };

  const saveCard = () => {
    const q = qInput.trim();
    const a = aInput.trim();
    if (!q || !a) return;

    if (editingId == null) {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setFlashcards((prev) => [...prev, { id, question: q, answer: a }]);
      setCurrent(flashcards.length);
    } else {
      setFlashcards((prev) => prev.map((c) => (c.id === editingId ? { ...c, question: q, answer: a } : c)));
    }

    setEditingId(null);
    setQInput("");
    setAInput("");
    setPage("home");
  };

  const deleteCurrent = () => {
    if (!flashcards.length) return;
    const id = flashcards[current].id;
    setFlashcards((prev) => prev.filter((c) => c.id !== id));
    setShowAnswer(false);
  };

  // Simple, minimal unstyled UI per request
  if (page === "add") {
    return (
      <div className="container">
        <div className="nav">
          <h1 className="title">{editingId == null ? "Add card" : "Edit card"}</h1>
          <div>
            <button className="btn btn-secondary" onClick={() => { setPage("home"); setEditingId(null); }}>Back</button>
          </div>
        </div>

        <main className="main">
          <form className="form" onSubmit={(e) => { e.preventDefault(); saveCard(); }}>
            <label className="label">Question</label>
            <textarea className="textarea" value={qInput} onChange={(e) => setQInput(e.target.value)} />

            <label className="label" style={{ marginTop: 12 }}>Answer</label>
            <textarea className="textarea" value={aInput} onChange={(e) => setAInput(e.target.value)} />

            <div className="controls" style={{ marginTop: 12 }}>
              <button type="submit" className="btn btn-primary">{editingId == null ? "Add card" : "Save"}</button>
              <button type="button" className="btn btn-secondary" onClick={() => { setQInput(""); setAInput(""); setEditingId(null); }}>Clear</button>
            </div>
          </form>
        </main>
      </div>
    );
  }

  // page === 'home'
    return (
    <div className="container">
      <div className="nav">
        <h1 className="title">Flashcards</h1>
        <div>
          <button className="btn btn-secondary" onClick={startAdd}>Add Card</button>
        </div>
      </div>

      <main className="main">
        {flashcards.length ? (
          <div className="card">
            <div className="card-qa">
              <strong>Question</strong>
              <p>{showAnswer ? flashcards[current].answer : flashcards[current].question}</p>
            </div>

            <div className="controls">
              <button className="btn btn-primary" onClick={() => setShowAnswer((s) => !s)}>{showAnswer ? "Hide Answer" : "Show Answer"}</button>
            </div>

            <div className="controls" style={{ marginTop: 8 }}>
              <button className="btn btn-nav" onClick={prevCard}>Previous</button>
              <button className="btn btn-nav" onClick={nextCard}>Next</button>
            </div>

            <div className="meta">
              <small>Card {current + 1} of {flashcards.length}</small>
              <div>
                <button className="btn" onClick={startEditCurrent}>Edit</button>
                <button className="btn" onClick={deleteCurrent} style={{ marginLeft: 8 }}>Delete</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="card">No cards yet — add your first flashcard.</div>
        )}

        <div className="footer">
          <button className="btn btn-secondary" onClick={() => { setFlashcards(seedCards()); setCurrent(0); }}>Reset Sample</button>
        </div>
      </main>
    </div>
  );
}

