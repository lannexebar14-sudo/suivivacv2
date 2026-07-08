'use client';
import './globals.css';
import { useEffect, useMemo, useState } from 'react';

const CODE_VALENTIN = '1803';
const euro = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));

export default function Page() {
  const [mode, setMode] = useState('franck');
  const [code, setCode] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [entries, setEntries] = useState([]);
  const [totals, setTotals] = useState({ cashIn: 0, card: 0, transfers: 0, cashAvailable: 0, totalRevenue: 0 });
  const [msg, setMsg] = useState('');

  const [service, setService] = useState({ date: new Date().toISOString().slice(0,10), cash: '', card: '', products: '', note: '' });
  const [transfer, setTransfer] = useState({ amount: '', note: '' });

  async function load() {
    const res = await fetch('/api/entries', { cache: 'no-store' });
    const data = await res.json();
    setEntries(data.entries || []);
    setTotals(data.totals || totals);
  }

  useEffect(() => { load(); }, []);

  async function submitService(e) {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/entries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'service', ...service }) });
    if (res.ok) {
      setMsg('Service enregistré ✅');
      setService({ date: new Date().toISOString().slice(0,10), cash: '', card: '', products: '', note: '' });
      load();
    } else setMsg('Erreur lors de l’enregistrement');
  }

  async function submitTransfer(e) {
    e.preventDefault();
    const res = await fetch('/api/entries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'cash_transfer', ...transfer }) });
    if (res.ok) {
      setMsg('Transfert/retrait espèces enregistré ✅');
      setTransfer({ amount: '', note: '' });
      load();
    } else setMsg('Erreur lors de l’enregistrement');
  }

  async function resetAll() {
    if (!confirm('Effacer tout le suivi ?')) return;
    const res = await fetch('/api/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: CODE_VALENTIN }) });
    if (res.ok) { setMsg('Suivi remis à zéro'); load(); }
  }

  const services = useMemo(() => entries.filter(e => e.type === 'service'), [entries]);
  const moves = useMemo(() => entries.filter(e => e.type === 'cash_transfer'), [entries]);

  if (mode === 'valentin' && !unlocked) {
    return <main className="wrap login">
      <div className="hero">
        <h1>Accès Valentin</h1>
        <p className="sub">Entre ton code patron pour voir le suivi complet.</p>
        <input placeholder="Code" type="password" value={code} onChange={e=>setCode(e.target.value)} />
        <br/><br/>
        <button onClick={() => code === CODE_VALENTIN ? setUnlocked(true) : alert('Code invalide')}>Entrer</button>
        <br/><br/>
        <button className="btn2" onClick={() => setMode('franck')}>Retour espace Franck</button>
      </div>
    </main>
  }

  return <main className="wrap">
    <div className="hero">
      <div className="topbar">
        <div>
          <h1>LE MAMBO — Suivi vacances</h1>
          <div className="sub">Franck transmet les fins de service. Valentin suit les espèces, CB et produits manquants.</div>
        </div>
        <div className="badge">{mode === 'franck' ? 'Espace Franck' : 'Espace Valentin'}</div>
      </div>
    </div>

    <div className="tabs">
      <button className={'tab '+(mode==='franck'?'active':'')} onClick={()=>setMode('franck')}>Franck</button>
      <button className={'tab '+(mode==='valentin'?'active':'')} onClick={()=>setMode('valentin')}>Valentin</button>
    </div>

    <div className="grid">
      <div className="card cash"><div className="label">Espèces disponibles</div><div className="big">{euro(totals.cashAvailable)}</div></div>
      <div className="card"><div className="label">Total CB</div><div className="big">{euro(totals.card)}</div></div>
      <div className="card"><div className="label">CA total déclaré</div><div className="big">{euro(totals.totalRevenue)}</div></div>
    </div>

    {msg && <p className="ok">{msg}</p>}

    {mode === 'franck' && <div className="card">
      <h2>Fin de service</h2>
      <form className="form" onSubmit={submitService}>
        <label>Date<input type="date" value={service.date} onChange={e=>setService({...service,date:e.target.value})} required /></label>
        <label>Espèces réalisées<input inputMode="decimal" placeholder="Ex : 250" value={service.cash} onChange={e=>setService({...service,cash:e.target.value})} required /></label>
        <label>Carte bancaire<input inputMode="decimal" placeholder="Ex : 680" value={service.card} onChange={e=>setService({...service,card:e.target.value})} required /></label>
        <label className="full">Produits manquants<textarea placeholder="Ex : Vodka, Ricard, coca, serviettes..." value={service.products} onChange={e=>setService({...service,products:e.target.value})}></textarea></label>
        <label className="full">Note<textarea placeholder="Ex : incident, remarque, besoin urgent..." value={service.note} onChange={e=>setService({...service,note:e.target.value})}></textarea></label>
        <button className="full">Envoyer à Valentin</button>
      </form>
    </div>}

    {mode === 'valentin' && unlocked && <>
      <div className="card">
        <h2>Retrait / transfert d’espèces</h2>
        <p className="sub">Quand Franck te remet ou transfère de l’espèce, ajoute le montant ici : il sera soustrait des espèces disponibles.</p>
        <form className="form" onSubmit={submitTransfer}>
          <label>Montant retiré/transféré<input inputMode="decimal" placeholder="Ex : 300" value={transfer.amount} onChange={e=>setTransfer({...transfer,amount:e.target.value})} required /></label>
          <label>Motif / note<input placeholder="Ex : remis à Valentin" value={transfer.note} onChange={e=>setTransfer({...transfer,note:e.target.value})} /></label>
          <button className="full">Soustraire du total espèces</button>
        </form>
      </div>

      <div className="card">
        <h2>Historique des services</h2>
        <table className="table"><thead><tr><th>Date</th><th>Espèces</th><th>CB</th><th>Produits manquants</th><th>Note</th></tr></thead><tbody>
          {services.map(e => <tr key={e.id}><td>{e.date}</td><td>{euro(e.cash)}</td><td>{euro(e.card)}</td><td>{e.products || '-'}</td><td>{e.note || '-'}</td></tr>)}
        </tbody></table>
      </div>

      <div className="card">
        <h2>Mouvements espèces</h2>
        <table className="table"><thead><tr><th>Date</th><th>Montant soustrait</th><th>Note</th></tr></thead><tbody>
          {moves.map(e => <tr key={e.id}><td>{new Date(e.createdAt).toLocaleString('fr-FR')}</td><td>{euro(e.amount)}</td><td>{e.note || '-'}</td></tr>)}
        </tbody></table>
        <br/><button className="danger" onClick={resetAll}>Remettre tout à zéro</button>
      </div>
    </>}
  </main>
}
