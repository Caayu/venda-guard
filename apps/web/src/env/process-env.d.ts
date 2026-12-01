// Variáveis públicas precisam ser lidas com acesso estático (`process.env.NOME`)
// para que o Next.js as substitua no bundle. Declará-las aqui mantém esse acesso
// tipado sem afrouxar `noPropertyAccessFromIndexSignature`.
declare namespace NodeJS {
  interface ProcessEnv {
    readonly NEXT_PUBLIC_APP_URL?: string
  }
}
