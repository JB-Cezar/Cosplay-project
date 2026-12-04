"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { resizeForUpload, UnreadableImageError } from "@/lib/imageResize";
import { addEventPhotos } from "@/lib/data/actions";
import type { PhotoInput } from "@/lib/photos";
import { createBatcher, withRetry } from "@/lib/uploadQueue";

const MAX_FILES = 30;
const CONCURRENCY = 3;
/** Registra no banco a cada 5 fotos enviadas, para não perder o lote inteiro se algo cair. */
const BATCH_SIZE = 5;
const UNCONFIRMED = "Não foi possível confirmar o envio de algumas fotos. Recarregue a página para conferir.";

type Failure = { file: File; reason: string };
type Uploaded = PhotoInput & { paths: string[]; file: File };

export function PhotoUploader({ eventId }: { eventId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(0);
  const [failures, setFailures] = useState<Failure[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!busy) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [busy]);

  async function uploadOne(file: File): Promise<Uploaded> {
    let resized;
    try {
      resized = await resizeForUpload(file);
    } catch (e) {
      throw new Error(
        e instanceof UnreadableImageError
          ? "não foi possível ler este formato de foto"
          : "não foi possível preparar a foto; tente de novo",
      );
    }
    const supabase = createBrowserSupabase();
    const id = crypto.randomUUID();
    const path = `${eventId}/${id}.${resized.ext}`;
    const thumbPath = `${eventId}/${id}-thumb.${resized.ext}`;
    const contentType = resized.ext === "webp" ? "image/webp" : "image/jpeg";
    const opts = { contentType, cacheControl: "3600", upsert: false };
    const bucket = supabase.storage.from("photos");
    const full = await bucket.upload(path, resized.full, opts);
    if (full.error) throw new Error("falha no envio");
    const thumb = await bucket.upload(thumbPath, resized.thumb, opts);
    if (thumb.error) {
      await bucket.remove([path]);
      throw new Error("falha no envio");
    }
    return { path, thumbPath, width: resized.width, height: resized.height, paths: [path, thumbPath], file };
  }

  async function run(files: File[]) {
    setBusy(true);
    setError(null);
    setMessage(null);
    setFailures([]);
    setDone(0);
    setTotal(files.length);

    const failed: Failure[] = [];
    let saved = 0;
    let unconfirmed = false;
    let saveError: string | null = null;

    async function register(batch: Uploaded[]) {
      const photos = batch.map(({ path, thumbPath, width, height }) => ({ path, thumbPath, width, height }));
      let result: { error?: string; added?: number };
      try {
        // Falha de rede: repete (o servidor ignora caminhos já registrados).
        result = await withRetry(() => addEventPhotos(eventId, photos));
      } catch {
        // Não sabemos se as linhas foram gravadas: mantém os arquivos.
        unconfirmed = true;
        return;
      }
      if (result.error) {
        // O servidor respondeu com erro: nada foi gravado (um único comando), então
        // remove os arquivos para não deixar órfãos no Storage.
        try {
          await createBrowserSupabase().storage.from("photos").remove(batch.flatMap((u) => u.paths));
        } catch {
          /* melhor esforço */
        }
        saveError = result.error;
        failed.push(...batch.map((u) => ({ file: u.file, reason: "falha ao salvar" })));
      } else {
        saved += batch.length;
      }
    }

    try {
      const batcher = createBatcher<Uploaded>(BATCH_SIZE, register);
      let next = 0;
      let finished = 0;
      async function worker() {
        while (next < files.length) {
          const file = files[next++];
          try {
            batcher.push(await uploadOne(file));
          } catch (e) {
            failed.push({ file, reason: e instanceof Error ? e.message : "falha no envio" });
          }
          finished += 1;
          setDone(finished);
        }
      }
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker));
      await batcher.drain();

      if (saved > 0) {
        setMessage(`${saved} ${saved === 1 ? "foto adicionada" : "fotos adicionadas"}.`);
      }
      setError(unconfirmed ? UNCONFIRMED : saveError);
      setFailures(failed);
      if (saved > 0 || unconfirmed) router.refresh();
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (files.length > MAX_FILES) {
      setMessage(null);
      setFailures([]);
      setError(`Escolha até ${MAX_FILES} fotos por vez.`);
      e.target.value = "";
      return;
    }
    void run(files);
  }

  return (
    <div className="flex flex-col gap-3">
      <label
        className={`flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-accent px-5 py-3 font-bold text-white shadow-sm hover:bg-accent-hover focus-within:outline focus-within:outline-3 focus-within:outline-detail ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        Adicionar fotos
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          onChange={onChange}
          className="sr-only"
        />
      </label>
      {busy && (
        <p role="status" className="font-semibold">
          Enviando {Math.min(done + 1, total)} de {total}… Não feche esta página.
        </p>
      )}
      {message && (
        <p role="status" className="font-semibold text-success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}
      {failures.length > 0 && (
        <div role="alert" className="rounded-2xl border-2 border-danger p-4">
          <p className="mb-2 font-semibold text-danger">Algumas fotos não foram enviadas:</p>
          <ul className="mb-3 list-disc pl-5 text-sm break-words">
            {failures.map((f, i) => (
              <li key={i}>
                {f.file.name}: {f.reason}
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(failures.map((f) => f.file))}
            className="min-h-12 rounded-full border-2 border-detail px-5 font-semibold text-detail disabled:opacity-60"
          >
            Tentar de novo
          </button>
        </div>
      )}
    </div>
  );
}
