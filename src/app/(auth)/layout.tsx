// Layout do grupo (auth) - resolve erro "doesn't have a root layout"
// As páginas login, forgot-password e reset-password são autossuficientes
// (já trazem fundo, layout e estrutura próprios), então este layout só repassa
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
