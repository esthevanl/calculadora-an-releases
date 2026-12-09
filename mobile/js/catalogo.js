// Catálogo de Propostas no celular: leitura e contas (sem DOM: testável em Node).
// O catálogo NÃO vem no site (que é público): o computador grava a versão do celular no servidor do escritório
// (src/js/propostas/celular.js, configuração "propostas_catalogo_celular") e esta tela só lê de lá.
export const CHAVE_CELULAR = 'propostas_catalogo_celular';

/** Lê a versão gravada no servidor (texto JSON); devolve null se não houver ou estiver estragada. */
export function lerCatalogoCelular(texto) {
  try {
    const c = typeof texto === 'string' ? JSON.parse(texto) : texto;
    return c && c.v === 1 && Array.isArray(c.servicos) && Array.isArray(c.blocos) ? c : null;
  } catch { return null; }
}

/** Preço de um item para o porte (índice em portes); null quando não se aplica ("—"). */
export function precoPorte(item, i) {
  const v = Array.isArray(item?.p) ? item.p[i] : null;
  return Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null;
}

/** Total do fixo de um combo no porte, com o desconto do combo (o desconto vale só para o fixo). */
export function totalCombo(cat, combo, i) {
  let fixo = 0; let mensal = 0; let falta = false; // falta: algum serviço do combo não se aplica a este porte
  for (const id of combo.s || []) {
    const s = cat.servicos.find((x) => x.id === id); if (!s) continue;
    const v = precoPorte(s, i); if (v === null) { falta = true; continue; }
    // Como no montador (calculo.js): fixo e misto somam o fixo (com quantidade); o mensal soma uma vez; êxito não tem fixo.
    const q = s.qtd ? Math.max(1, Math.round(Number(combo.qtd?.[id]) || 1)) : 1;
    if (s.t === 'fixo' || s.t === 'misto') fixo += v * q;
    if (s.t === 'mensal') mensal += v;
  }
  const desc = Math.min(50, Math.max(0, Number(combo.desc) || 0));
  return { fixo: Math.round(fixo * (1 - desc / 100) * 100) / 100, mensal, desc, falta };
}
