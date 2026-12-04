"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createPerson, deletePerson, renamePerson } from "@/lib/data/actions";
import { MAX_NAME_LENGTH, normalizeName } from "@/lib/names";
import type { Person } from "@/lib/types";
import { ConfirmButton } from "@/components/ConfirmButton";
import a from "@/components/admin/admin.module.scss";

function PersonRow({ person }: { person: Person }) {
  const [name, setName] = useState(person.display_name);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const changed = name.trim() !== person.display_name;

  return (
    <li className={a.cartao}>
      <div className={a.linha}>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-label={`Nome de ${person.display_name}`}
          maxLength={MAX_NAME_LENGTH}
          className={a.campoFlex}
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
            className={a.botaoRoxo}
          >
            {pending ? "Salvando…" : "Salvar"}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className={a.erro}>
          {error}
        </p>
      )}
      <form action={deletePerson.bind(null, person.id)}>
        <ConfirmButton
          message={`Excluir ${person.display_name}? Os bottons dessa pessoa serão apagados.`}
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
    <section className={a.caixaNova}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) create(false);
        }}
        className={a.linha}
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
          className={a.campoFlex}
        />
        <button
          type="submit"
          disabled={pending || !name.trim()}
          className={a.botaoRoxo}
        >
          {pending ? "Criando…" : "Nova pessoa"}
        </button>
      </form>

      {similar && (
        <div role="alert" className={a.aviso}>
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
            className={a.botaoRoxo}
          >
            Usar essa
          </button>
          <button
            type="button"
            onClick={() => create(true)}
            disabled={pending}
            className={a.botaoContorno}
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
    <div className={a.pilha}>
      <NewPerson />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar pessoa…"
        aria-label="Buscar pessoa"
        className={a.campo}
      />
      <p className={a.suave}>{visible.length} pessoas</p>
      {visible.length === 0 ? (
        <p>Ninguém encontrado.</p>
      ) : (
        <ul className={a.pilha}>
          {visible.map((p) => (
            <PersonRow key={`${p.id}:${p.display_name}`} person={p} />
          ))}
        </ul>
      )}
    </div>
  );
}
