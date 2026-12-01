export const WEB_PLAYER_URL = "http://playerbr.webplayer.one/";

// Botao externo para o Web Player do Ithalo (reproducao fora do CINEVERSE).
// So abre o site em outra aba: nao faz login, nao embute nada e nao guarda
// nenhuma credencial no repo. Quem clica precisa do login do provedor.
// Excecao autorizada pelo Ithalo em 2026-12-01 (ver agentes.md, secao 5).
export default function WebPlayerButton() {
  return (
    <a
      href={WEB_PLAYER_URL}
      target="_blank"
      rel="noreferrer"
      className="ml-3 mt-5 inline-flex items-center gap-2 rounded-lg bg-zinc-800 px-6 py-3 text-base font-bold text-white ring-1 ring-zinc-600 transition hover:bg-zinc-700"
    >
      <span aria-hidden="true">▶</span> Assistir no Web Player
    </a>
  );
}
