const BASE_URL =
  (typeof importMeta !== 'undefined' && import.meta?.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process?.env?.REACT_APP_API_URL) ||
  'http://localhost:4200';

const path = (p) => `${BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;

const tratarErroResposta = async (res) => {
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    const err = new Error(res.statusText || 'HTTP error');
    err.status = res.status;
    err.body = txt;
    throw err;
  }
  return res;
};

export const listarAssociacoesPorCampeonato = async (campeonatoId) => {
  const res = await fetch(path(`/campeonato-atletica?campeonatoId=${encodeURIComponent(campeonatoId)}`));
  await tratarErroResposta(res);
  return await res.json(); // [{ campeonatoId, atleticaId }, ...]
};

const criarAssociacao = async (campeonatoId, atleticaId) => {
  const res = await fetch(path('/campeonato-atletica'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ campeonatoId, atleticaId })
  });
  await tratarErroResposta(res);
  return true;
};

const removerAssociacao = async (campeonatoId, atleticaId) => {
  const res = await fetch(path(`/campeonato-atletica/${encodeURIComponent(campeonatoId)}/${encodeURIComponent(atleticaId)}`), {
    method: 'DELETE'
  });
  await tratarErroResposta(res);
  return true;
};

export const syncAtleticasDoCampeonato = async (campeonatoId, atleticasIds = []) => {
  const ids = Array.from(new Set((atleticasIds || []).map(String).filter(Boolean)));

  try {
    const res = await fetch(path('/campeonato-atletica/sync'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campeonatoId, atleticasIds: ids })
    });
    if (res.ok) return true;
  } catch (_) {}

  const atuais = await listarAssociacoesPorCampeonato(campeonatoId);
  const atuaisIds = new Set(
    (atuais || []).map(a => String(a.atleticaId ?? a.idAtletica ?? a.atletica_id ?? a.atletica)).filter(Boolean)
  );

  const alvo = new Set(ids);
  const toAdd = ids.filter(id => !atuaisIds.has(id));
  const toRemove = Array.from(atuaisIds).filter(id => !alvo.has(id));

  for (const id of toAdd) await criarAssociacao(campeonatoId, id);
  for (const id of toRemove) await removerAssociacao(campeonatoId, id);

  return true;
};