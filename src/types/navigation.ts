export type NavigationId =
  | "Dashboard"
  | "Produtos"
  | "Estoque"
  | "Relatórios"
  | "Configurações"
  | "Voz";

export type NavigationItem = {
  id: NavigationId;
  label: string;
};