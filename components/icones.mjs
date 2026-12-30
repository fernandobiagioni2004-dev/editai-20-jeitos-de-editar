// Ícones de traço, desenhados para o EditAI. Grade 24x24; a cor vem do texto em volta.
const D = {
  microfone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  documento: '<path d="M6 3h8l4 4v14H6z"/><path d="M9.5 11.5h5M9.5 15.5h5"/>',
  resumo: '<path d="M4 6h16M4 11h16M4 16h9"/>',
  tarefas: '<path d="M4 6.5l1.5 1.5L8 5M4 13.5l1.5 1.5L8 12M12 7h8M12 14h8"/>',
  alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  chat: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
  grafico: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  pessoa: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  video: '<rect x="3" y="6.5" width="12" height="11" rx="2"/><path d="M15 10.5l6-3.5v10l-6-3.5"/>',
  ferramentas: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M16.75 13.5v6.5M13.5 16.75H20"/>',
  ia: '<path d="M12 3l2.2 6.3L20.500 12l-6.300 2.500L12 21l-2.200-6.500L3.500 12l6.300-2.700z"/>',
  relogio: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.200l3.500 2"/>',
  envio: '<path d="M4 12L20 4l-5 16-3.500-6.500z"/>',
  escudo: '<path d="M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6z"/><path d="M8.800 12l2.300 2.300L15.300 10"/>',
  olho: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  dinheiro: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9.200c-.6-1-1.600-1.400-2.800-1.400-1.500 0-2.700.8-2.700 2.100 0 2.900 5.600 1.300 5.600 4.200 0 1.300-1.300 2.100-2.900 2.100-1.300 0-2.400-.5-3-1.500M12 6v12"/>',
  casa: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5.500h4V20"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
export const nomes = Object.keys(D);
export function icone(nome, tam = 48, traco = 1.8) {
  if (!D[nome]) throw new Error(`Ícone "${nome}" não existe. Use um destes: ${nomes.join(", ")}`);
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">${D[nome]}</svg>`;
}
