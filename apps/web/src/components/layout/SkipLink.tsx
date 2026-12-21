/** Primeiro Tab da página: deixa quem usa teclado pular o menu e ir direto ao conteúdo. */
export function SkipLink() {
  return (
    <a
      href="#conteudo"
      className="bg-cta text-on-cta fixed top-2 left-2 z-[60] -translate-y-20 rounded-full px-4 py-3 text-[15px] font-semibold no-underline focus:translate-y-0"
    >
      Pular para o conteúdo
    </a>
  );
}
