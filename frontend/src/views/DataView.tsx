import type * as api from '../api'

interface Props {
  data: api.Dataset
  datasets: api.DatasetInfo[]
  nextDataset: string
  comparison: api.DatasetComparison | null
  busy: boolean
  onNextDataset: (value: string) => void
  onPreview: () => void
  onLoad: () => void
}

export function DataView({ data, datasets, nextDataset, comparison, busy, onNextDataset, onPreview, onLoad }: Props) {
  return <section className="panel"><h2>Forhåndslagde datagrunnlag</h2>
    <p>Forhåndsvis forskjellene før innlasting. Ingen filer endres.</p>
    <label htmlFor="dataset">Nytt datasett</label>
    <select id="dataset" value={nextDataset} disabled={busy} onChange={e => onNextDataset(e.target.value)}>
      <option value="">Velg datasett</option>
      {datasets.filter(d => d.id !== data.dataset.id).map(d => <option key={d.id} value={d.id}>{d.title} · v{d.version}</option>)}</select>
    <p>{datasets.find(d => d.id === nextDataset)?.description}</p>
    <button className="secondary" disabled={busy || !nextDataset} onClick={onPreview}>Forhåndsvis endringer</button>
    {comparison && <><h3>{comparison.previous.id} / v{comparison.previous.version} → {comparison.next.id} / v{comparison.next.version}</h3>
      <p>{comparison.same_family
        ? 'Samme scenario: gyldige aktive fravær beholdes.'
        : 'Et annet scenario startes. Aktive fravær overføres ikke; tidligere valg og svar beholdes som økthistorikk.'}</p>
      {comparison.unchanged
        ? <p>Innholdet er uendret. Nytt grunnlag krever likevel ny vurdering og arver ingen aksept.</p>
        : <div className="changes">{comparison.changes.map((change, index) => <div className="inset" key={index}>
          <strong>{change.label}</strong><p>Før: {change.before_label}</p><p>Etter: {change.after_label}</p></div>)}</div>}
      <button disabled={busy} onClick={onLoad}>Last inn oppdaterte vaktdata</button>
    </>}
    <p className="meta">Historikk og satser er syntetiske, skrevet av Codex på Odins mandat 08.11.2026. Scenarioene er ikke reelle arbeidsplaner.</p>
  </section>
}
