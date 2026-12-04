"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createPerson, deletePerson, renamePerson } from "@/lib/data/actions";
import { MAX_NAME_LENGTH, normalizeName } from "@/lib/names";
import type { Person } from "@/lib/types";
import { ConfirmButton } from "@/components/ConfirmButton";

function PersonRow({ person }: { person: Person }) {
  const [name, setName] = useState(person.display_name);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const changed = name.trim() !== person.display_name;

  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3 shadow-sm">
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-label={`Nome de ${person.display_name}`}
          maxLength={MAX_NAME_LENGTH}
          className="min-h-12 min-w-0 flex-1 rounded-xl border bg-surface px-3 py-2"
        />
        {changed && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await renamePerson(person.id, name);
                if (res.error) setError(res.error);
              })
            }
            className="min-h-12 rounded-full bg-accent px-4 font-bold text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {pending ? "Salvando…" : "Salvar"}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <form action={deletePerson.bind(null, person.id)}>
        <ConfirmButton
          message={`Excluir ${person.display_name}? Os bottons dessa pessoa serão apagados.`}
          className="min-h-11 rounded-full border-2 border-danger bg-surface px-4 font-semibold text-danger hover:bg-danger/5"
        >
          Excluir
        </ConfirmButton>
      </form>
    </li>
  );
}

function NewPerson() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [similar, setSimilar] = useState<Person[] | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function create(force: boolean) {
    setMessage(null);
    start(async () => {
      const res = await createPerson(name, force);
      if (res.error) {
        setSimilar(null);
        setMessage({ kind: "error", text: res.error });
      } else if (res.similar) {
        setSimilar(res.similar);
      } else if (res.person) {
        setSimilar(null);
        setName("");
        setMessage({ kind: "ok", text: `Pessoa cadastrada: ${res.person.display_name} ✓` });
        router.refresh();
      }
    });
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-botton bg-botton-soft p-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) create(false);
        }}
        className="flex gap-2"
      >
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSimilar(null);
            setMessage(null);
          }}
          placeholder="Nome da nova pessoa"
          aria-label="Nova pessoa"
          autoComplete="off"
          maxLength={MAX_NAME_LENGTH}
          className="min-h-12 min-w-0 flex-1 rounded-xl border bg-surface px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending || !name.trim()}
          className="min-h-12 rounded-full bg-accent px-4 font-bold text-white hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "Criando…" : "Nova pessoa"}
        </button>
      </form>

      {similar && (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border-2 border-gold-ink bg-gold-soft p-3">
          {similar.map((p) => (
            <p key={p.id}>
              Você quis dizer: <strong>{p.display_name}</strong>?
            </p>
          ))}
          <button
            type="button"
            onClick={() => {
              setSimilar(null);
              setName("");
            }}
            className="min-h-12 rounded-full bg-accent px-4 py-2 font-bold text-white hover:bg-accent-hover"
          >
            Usar essa
          </button>
          <button
            type="button"
            onClick={() => create(true)}
            disabled={pending}
            className="min-h-12 rounded-full border border-line-strong bg-surface px-4 py-2 font-semibold disabled:opacity-60"
          >
            Criar nova mesmo assim
          </button>
        </div>
      )}

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={message.kind === "error" ? "font-semibold text-danger" : "font-semibold text-success"}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}

export function PeopleManager({ people }: { people: Person[] }) {
  const [query, setQuery] = useState("");
  const q = normalizeName(query);
  const visible = q ? people.filter((p) => normalizeName(p.display_name).includes(q)) : people;
  return (
    <div className="flex flex-col gap-4">
      <NewPerson />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar pessoa…"
        aria-label="Buscar pessoa"
        className="min-h-12 rounded-xl border bg-surface px-3 py-3"
      />
      <p className="text-sm text-muted">{visible.length} pessoas</p>
      {visible.length === 0 ? (
        <p>Ninguém encontrado.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((p) => (
            <PersonRow key={`${p.id}:${p.display_name}`} person={p} />
          ))}
        </ul>
      )}
    </div>
  );
}
