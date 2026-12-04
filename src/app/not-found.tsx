import { Button } from "@/components/ui/Button";
import s from "./pagina.module.scss";

export default function NotFound() {
  return (
    <div className={s.aviso}>
      <span aria-hidden="true" className={s.avisoIcone}>🌸</span>
      <h1 className={s.avisoTitulo}>Página não encontrada</h1>
      <p>Não encontramos o que você procurou. O link pode estar errado ou a página foi removida.</p>
      <Button variant="roxo" href="/">
        Voltar ao início
      </Button>
    </div>
  );
}
