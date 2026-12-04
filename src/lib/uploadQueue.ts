/** Utilitários puros para o envio de fotos (sem DOM), testáveis em Node. */

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Repete `fn` quando ela lança (falha de rede), esperando `delays[i]` ms antes
 * da tentativa i+2. Um retorno normal (inclusive `{ error }`) nunca é repetido.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  delays: number[] = [1000, 3000],
  sleep: (ms: number) => Promise<void> = defaultSleep,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= delays.length) throw e;
      await sleep(delays[attempt]);
    }
  }
}

/** Fila de uma vaga: cada tarefa só começa quando a anterior termina (com sucesso ou erro). */
export function createSerialQueue() {
  let tail: Promise<unknown> = Promise.resolve();
  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = tail.then(task, task);
    tail = run.catch(() => undefined);
    return run;
  };
}

/**
 * Acumula itens e chama `flush` a cada `size` itens; `drain()` envia o resto.
 * Retorna as promessas de todos os envios para que o chamador espere por elas.
 */
export function createBatcher<T>(size: number, flush: (items: T[]) => Promise<void>) {
  let pending: T[] = [];
  const inFlight: Promise<void>[] = [];
  return {
    push(item: T) {
      pending.push(item);
      if (pending.length >= size) {
        const batch = pending;
        pending = [];
        inFlight.push(flush(batch));
      }
    },
    async drain() {
      if (pending.length > 0) {
        const batch = pending;
        pending = [];
        inFlight.push(flush(batch));
      }
      await Promise.all(inFlight);
    },
  };
}
