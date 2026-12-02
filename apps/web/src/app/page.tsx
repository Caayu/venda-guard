export default function HomePage() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 w-full [mask-image:linear-gradient(to_right,transparent_40%,black_80%)] lg:w-3/4"
      >
        <div className="absolute inset-x-[-10%] top-[30%] h-[46%] -skew-y-[10deg] aurora-ribbon" />
      </div>
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-medium sm:text-5xl">VendaGuard</h1>
          <p className="mt-6 text-md text-ink sm:text-lg">
            Monitoramento da capacidade de venda de lojas virtuais. O VendaGuard identifica
            problemas técnicos em páginas de produto, carrinho e checkout antes que eles interrompam
            as vendas.
          </p>
          <p className="mt-10 border-l-2 border-action pl-4 text-sm text-ink-muted">
            Esta é uma página temporária da fundação técnica. O produto ainda não está disponível.
          </p>
        </div>
      </div>
    </div>
  )
}
