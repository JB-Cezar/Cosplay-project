"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { createPerson, saveAttendance } from "@/lib/data/actions";
import { normalizeName } from "@/lib/names";
import type { Person } from "@/lib/types";

const byName = (a: Person, b: Person) => a.display_name.localeCompare(b.display_name, "pt-BR");

export function AttendanceForm({
  eventId,
  people: initialPeople,
  initialIds,
}: {
  eventId: string;
  people: Person[];
  initialIds: string[];
}) {
  const [people, setPeople] = useState<Person[]>(() => [...initialPeople].sort(byName));
  const [ticked, setTicked] = useState<Set<string>>(() => new Set(initialIds));
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(initialIds));
  const [query, setQuery] = useState("");
  const [similar, setSimilar] = useState<Person[] | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, startSave] = useTransition();
  const [creating, startCreate] = useTransition();

  const dirty = useMemo(() => {
    if (ticked.size !== savedIds.size) return true;
    for (const id of ticked) if (!savedIds.has(id)) return true;
    return false;
  }, [ticked, savedIds]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ""; // navegadores antigos só mostram o aviso com returnValue
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const q = normalizeName(query);
  const visible = q ? people.filter((p) => normalizeName(p.display_name).includes(q)) : people;

  function setTick(id: string, on: boolean) {
    setTicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
    setMessage(null);
  }

  function addPerson(person: Person) {
    setPeople((prev) => (prev.some((p) => p.id === person.id) ? prev : [...prev, person].sort(byName)));
    setTick(person.id, true);
    setQuery("");
    setSimilar(null);
  }

  function create(force: boolean) {
    setMessage(null);
    startCreate(async () => {
      const res = await createPerson(query, force);
      if (res.error) {
        setSimilar(null);
        setMessage({ kind: "error", text: res.error });
      } else if (res.similar) {
        setSimilar(res.similar);
      } else if (res.person) {
        addPerson(res.person);
      }
    });
  }

  function save() {
    setMessage(null);
    const ids = [...ticked];
    startSave(async () => {
      const res = await saveAttendance(eventId, ids);
      if (res.error) {
        setMessage({ kind: "error", text: res.error });
      } else {
        setSavedIds(new Set(ids));
        setMessage({ kind: "ok", text: "Presenças salvas ✓" });
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSimilar(null);
        }}
        placeholder="Buscar pessoa…"
        aria-label="Buscar pessoa"
        autoComplete="off"
        className="min-h-12 rounded-xl border bg-surface px-3 py-3"
      />

      {query.trim() && (
        <button
          type="button"
          onClick={() => create(false)}
          disabled={creating}
          className="min-h-12 rounded-xl border-2 border-dashed border-botton bg-botton-soft px-4 py-3 text-left font-semibold text-botton disabled:opacity-60"
        >
          {creating ? "Criando…" : `+ nova pessoa: "${query.trim().replace(/\s+/g, " ")}"`}
        </button>
      )}

      {similar && (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border-2 border-gold-ink bg-gold-soft p-3">
          {similar.map((p) => (
            <div key={p.id} className="flex flex-col gap-2">
              <p>
                Você quis dizer: <strong>{p.display_name}</strong>?
              </p>
              <button
                type="button"
                onClick={() => addPerson(p)}
                className="min-h-12 rounded-full bg-accent px-4 py-2 font-bold text-white hover:bg-accent-hover"
              >
                Marcar essa
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => create(true)}
            disabled={creating}
            className="min-h-12 rounded-full border border-line-strong bg-surface px-4 py-2 font-semibold disabled:opacity-60"
          >
            Criar nova mesmo assim
          </button>
        </div>
      )}

      <p aria-live="polite" className="font-semibold">
        {ticked.size} {ticked.size === 1 ? "marcado" : "marcados"}
      </p>

      {visible.length === 0 ? (
        <p>{people.length === 0 ? "Nenhuma pessoa cadastrada ainda." : "Ninguém encontrado."}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((p) => (
            <li key={p.id}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 has-checked:border-accent has-checked:bg-accent-soft has-checked:font-semibold">
                <input
                  type="checkbox"
                  checked={ticked.has(p.id)}
                  onChange={(e) => setTick(p.id, e.target.checked)}
                  className="h-6 w-6 shrink-0 accent-accent"
                />
                <span>{p.display_name}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-line bg-background/95 px-4 py-3 shadow-[0_-4px_12px_rgb(0_0_0/0.4)] backdrop-blur">
        {message && (
          <p role={message.kind === "error" ? "alert" : "status"} className={message.kind === "error" ? "font-semibold text-danger" : "font-semibold text-success"}>
            {message.text}
          </p>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="min-h-12 rounded-full bg-accent px-5 py-3 font-bold text-white shadow-sm hover:bg-accent-hover disabled:opacity-60"
        >
          {saving ? "Salvando…" : "Salvar presenças"}
        </button>
      </div>
    </div>
  );
}
