"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import bibleBooks from "@/data/bible-books.json";

type Testament = "all" | "old" | "new";
type Difficulty = "easy" | "medium" | "hard" | "mixed";

interface BibleBookEntry {
  id: string;
  file: string;
  bookKey: string;
  bookNumber: number;
  testament: "old" | "new";
  en: string;
  ru: string;
  clue: string;
  difficulty: "easy" | "medium" | "hard";
}

type Phase = "config" | "playing" | "revealed" | "ended";

const PRESETS = [5, 10, 15, 20, 30] as const;

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function BibleBooksQuizPage() {
  const t = useTranslations("bibleBooks");
  const nav = useTranslations("nav");
  const books = useTranslations("bibleBookNames");
  const explanations = useTranslations("bibleBookExplanations");
  const diff = useTranslations("difficulty");
  const settings = useTranslations("settings");

  const [phase, setPhase] = useState<Phase>("config");
  const [testament, setTestament] = useState<Testament>("all");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [questionsCount, setQuestionsCount] = useState(10);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<BibleBookEntry[]>([]);

  const filteredEntries = useMemo(() => {
    const entries = bibleBooks as BibleBookEntry[];
    return entries.filter((e) => {
      const testamentMatch = testament === "all" || e.testament === testament;
      const difficultyMatch = difficulty === "mixed" || e.difficulty === difficulty;
      return testamentMatch && difficultyMatch;
    });
  }, [testament, difficulty]);

  const maxQuestions = useMemo(() => {
    return Math.min(filteredEntries.length, 50);
  }, [filteredEntries]);

  useEffect(() => {
    if (questionsCount > maxQuestions) {
      setQuestionsCount(Math.min(10, maxQuestions));
    }
  }, [maxQuestions, questionsCount]);

  const startGame = useCallback(() => {
    const shuffled = shuffleArray(filteredEntries);
    const selected = shuffled.slice(0, questionsCount);
    setQuestions(selected);
    setCurrentIndex(0);
    setPhase("playing");
  }, [filteredEntries, questionsCount]);

  const showAnswer = useCallback(() => {
    setPhase("revealed");
  }, []);

  const nextQuestion = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      setPhase("ended");
    } else {
      setCurrentIndex((i) => i + 1);
      setPhase("playing");
    }
  }, [currentIndex, questions.length]);

  const restart = useCallback(() => {
    startGame();
  }, [startGame]);

  const backToConfig = useCallback(() => {
    setPhase("config");
    setQuestions([]);
    setCurrentIndex(0);
  }, []);

  const currentQuestion = questions[currentIndex];
  const bookName = currentQuestion ? books(currentQuestion.bookKey) : "";
  const explanation = currentQuestion ? explanations(currentQuestion.id) : "";

  return (
    <div className="wrap">
      <div className="host-top">
        <Link href="/" className="brand">
          <img src="/logo.webp" alt="YouthConnect" className="logo sm" />
          <span className="title" style={{ fontSize: 22, margin: 0 }}>{t("title")}</span>
        </Link>
        <div className="flex">
          {phase !== "config" && (
            <span className="pill">
              {currentIndex + 1} / {questions.length}
            </span>
          )}
          {(phase === "playing" || phase === "revealed" || phase === "ended") && (
            <button
              className="btn"
              style={{ fontSize: 16, padding: "8px 16px" }}
              onClick={backToConfig}
            >
              {t("backToSettings")}
            </button>
          )}
        </div>
      </div>

      {phase === "config" && (
        <div>
          <p className="subtitle">{t("configDescription")}</p>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 12, fontWeight: 700 }}>
              {t("testamentFilter")}
            </label>
            <div className="flex" style={{ justifyContent: "flex-start" }}>
              {(["all", "old", "new"] as const).map((val) => (
                <button
                  key={val}
                  className={`setting-btn ${testament === val ? "active" : ""}`}
                  onClick={() => setTestament(val)}
                >
                  {t(`testament.${val}`)}
                </button>
              ))}
            </div>
            <p style={{ marginTop: 8, fontSize: 14, color: "rgba(240,240,255,0.6)" }}>
              {t("availablePictures")}: {filteredEntries.length}
            </p>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 12, fontWeight: 700 }}>
              {settings("difficulty.label")}
            </label>
            <div className="flex" style={{ justifyContent: "flex-start" }}>
              {(["easy", "medium", "hard", "mixed"] as const).map((val) => (
                <button
                  key={val}
                  className={`setting-btn ${difficulty === val ? "active" : ""}`}
                  onClick={() => setDifficulty(val)}
                >
                  {diff(val)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 12, fontWeight: 700 }}>
              {t("questionsCount")}: {questionsCount}
            </label>
            <div className="flex" style={{ justifyContent: "flex-start", gap: 8 }}>
              {PRESETS.filter((p) => p <= maxQuestions).map((preset) => (
                <button
                  key={preset}
                  className={`setting-btn ${questionsCount === preset ? "active" : ""}`}
                  onClick={() => setQuestionsCount(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={1}
              max={maxQuestions}
              value={Math.min(questionsCount, maxQuestions)}
              onChange={(e) => setQuestionsCount(Number(e.target.value))}
              style={{ width: "100%", maxWidth: 400, marginTop: 12 }}
            />
          </div>

          <div className="flex" style={{ marginTop: 32 }}>
            <button className="btn" onClick={startGame} disabled={filteredEntries.length === 0}>
              {t("startQuiz")} →
            </button>
            <Link
              href="/"
              className="btn"
              style={{
                background: "rgba(48,48,48,0.8)",
                color: "var(--mist)",
                border: "1px solid rgba(240,240,255,0.15)",
                textDecoration: "none",
              }}
            >
              ← {nav("home")}
            </Link>
          </div>
        </div>
      )}

      {(phase === "playing" || phase === "revealed") && currentQuestion && (
        <div className="center" style={{ minHeight: "78vh" }}>
          <div className="flex" style={{ width: "100%", justifyContent: "space-between", marginBottom: 16 }}>
            <span className="pill">
              {t("pictureProgress", { current: currentIndex + 1, total: questions.length })}
            </span>
          </div>

          {phase === "revealed" && (
            <div style={{ textAlign: "center", marginBottom: 12 }}>
              <h1 className="big-question selfie-q" style={{ marginBottom: 8 }}>
                <span className="hero-name">{bookName}</span>
              </h1>
              <p
                style={{
                  fontSize: "clamp(18px, 3vw, 28px)",
                  color: "rgba(255,255,255,0.92)",
                  maxWidth: 800,
                  margin: "0 auto",
                  lineHeight: 1.5,
                  fontWeight: 500,
                  textShadow: "0 2px 8px rgba(0,0,0,0.5)",
                }}
              >
                {explanation}
              </p>
            </div>
          )}

          <div style={{ position: "relative", width: "100%", maxWidth: 800 }}>
            <Image
              src={`/images/bible-books/${currentQuestion.file}`}
              alt={phase === "revealed" ? bookName : t("pictureAlt")}
              width={1024}
              height={576}
              style={{
                width: "100%",
                height: "auto",
                borderRadius: 20,
                border: "4px solid var(--cream)",
                boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
              }}
              priority
            />
          </div>

          <div className="flex" style={{ marginTop: 28 }}>
            {phase === "playing" ? (
              <button className="btn next-btn" onClick={showAnswer}>
                {t("showAnswer")}
              </button>
            ) : (
              <button className="btn next-btn" onClick={nextQuestion}>
                {currentIndex + 1 >= questions.length ? t("finish") : t("next")}
              </button>
            )}
          </div>
        </div>
      )}

      {phase === "ended" && (
        <div className="center" style={{ minHeight: "78vh" }}>
          <div className="result-big">🎉</div>
          <h1 className="title">{t("quizFinished")}</h1>
          <p className="subtitle">{t("thankYou")}</p>

          <div className="flex" style={{ marginTop: 28, gap: 16 }}>
            <button className="btn" onClick={restart}>
              {t("tryAgain")}
            </button>
            <Link
              href="/"
              className="btn"
              style={{
                background: "rgba(48,48,48,0.8)",
                color: "var(--mist)",
                border: "1px solid rgba(240,240,255,0.15)",
                textDecoration: "none",
              }}
            >
              {t("backToHome")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
