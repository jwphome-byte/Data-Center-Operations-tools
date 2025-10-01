import React, { useEffect, useState } from "react";
import { Server, Plus, Trash2 } from "lucide-react";
import mermaid from "mermaid";

// --- Safe Mermaid component ---
const Mermaid = ({ chart }) => {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    if (typeof window === "undefined" || !document) return;
    let cancelled = false;
    try {
      mermaid.initialize({ startOnLoad: false });
      const id = "mermaid-" + Math.random().toString(36).substr(2, 9);
      mermaid.render(id, chart).then(({ svg: svgCode }) => {
        if (!cancelled) setSvg(svgCode);
      });
    } catch (e) {
      setSvg(`<pre class='text-xs text-red-600'>Mermaid error: ${String(e)}</pre>`);
    }
    return () => {
      cancelled = true;
    };
  }, [chart]);
  return <div className="overflow-auto" dangerouslySetInnerHTML={{ __html: svg }} />;
};

// --- Seed data ---
const seed = {
  kpis: { sla: 99.95, latencyMs: 14, incidents30d: 1, vulnOpen: 3 },
  partners: [
    { id: 1, name: "RiverGrid Energy", service: "Hosting", sla: "99.9%" },
  ],
  vendors: [
    { id: 1, name: "Equinix", renewal: "2026-06-30", score: 89 },
  ],
  budget: [
    { id: 1, category: "OpEx", line: "Colocation & Power", planned: 420000, actual: 210000 },
  ],
  tickets: [],
  changes: [],
  rcas: [],
  staff: ["Alice","Bob","Charlie","Dana"],
  role: "Ops",
  audit: [],
};

// --- Local storage hook ---
const useLocalState = (key, initial) => {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
};

// --- Main Component ---
export default function DataCenterOpsTool() {
  const [store, setStore] = useLocalState("ncemc-dc-ops", seed);
  const [tab, setTab] = useState("dashboard");

  const chart = `graph TD
    A[User Request] --> B[Service Ticket]
    B --> C[Change Control]
    C --> D[Implementation]
    D --> E[Monitoring]
    E -->|Issue| B
    E --> F[Closure]
  `;

  // CRUD helpers for partners, vendors, budget
  const addPartner = () => setStore(s => ({...s, partners:[...s.partners,{id:Date.now(),name:"New Partner",service:"Service",sla:"SLA"}]}));
  const updatePartner = (id, field, value) => setStore(s=>({...s, partners:s.partners.map(p=>p.id===id?{...p,[field]:value}:p)}));
  const removePartner = (id) => setStore(s=>({...s, partners:s.partners.filter(p=>p.id!==id)}));

  const addVendor = () => setStore(s => ({...s, vendors:[...s.vendors,{id:Date.now(),name:"New Vendor",renewal:"2026-01-01",score:0}]}));
  const updateVendor = (id, field, value) => setStore(s=>({...s, vendors:s.vendors.map(v=>v.id===id?{...v,[field]:value}:v)}));
  const removeVendor = (id) => setStore(s=>({...s, vendors:s.vendors.filter(v=>v.id!==id)}));

  const addBudget = () => setStore(s => ({...s, budget:[...s.budget,{id:Date.now(),category:"OpEx",line:"New Line",planned:0,actual:0}]}));
  const updateBudget = (id, field, value) => setStore(s=>({...s, budget:s.budget.map(b=>b.id===id?{...b,[field]:value}:b)}));
  const removeBudget = (id) => setStore(s=>({...s, budget:s.budget.filter(b=>b.id!==id)}));

  // CRUD helpers for tickets, changes, rcas
  const addTicket = () => setStore(s => ({...s, tickets:[...s.tickets,{id:Date.now(), title:"New Ticket", severity:"Low", status:"Open", assignee:store.staff[0], created:new Date().toISOString().split('T')[0]}]}));
  const updateTicket = (id, field, value) => setStore(s=>({...s, tickets:s.tickets.map(t=>t.id===id?{...t,[field]:value}:t)}));
  const removeTicket = (id) => setStore(s=>({...s, tickets:s.tickets.filter(t=>t.id!==id)}));

  const addChange = () => setStore(s => ({...s, changes:[...s.changes,{id:Date.now(), description:"New Change", risk:"Low", status:"Planned", owner:store.staff[0]}]}));
  const updateChange = (id, field, value) => setStore(s=>({...s, changes:s.changes.map(c=>c.id===id?{...c,[field]:value}:c)}));
  const removeChange = (id) => setStore(s=>({...s, changes:s.changes.filter(c=>c.id!==id)}));

  const addRCA = () => setStore(s => ({...s, rcas:[...s.rcas,{id:Date.now(), incident:"Incident", impact:"Low", rootcause:"", corrective:"", owner:store.staff[0]}]}));
  const updateRCA = (id, field, value) => setStore(s=>({...s, rcas:s.rcas.map(r=>r.id===id?{...r,[field]:value}:r)}));
  const removeRCA = (id) => setStore(s=>({...s, rcas:s.rcas.filter(r=>r.id!==id)}));

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Server className="w-6 h-6" />
          <h1 className="text-xl font-semibold">NCEMC Data Center Operations Console</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['dashboard','partners','vendors','budget','tickets','changes','rcas','flowchart'].map(t=>(
            <button key={t} onClick={()=>setTab(t)} className={`px-3 py-1 rounded ${tab===t?"bg-black text-white":"bg-white border"}`}>{t}</button>
          ))}
        </div>
      </div>

      <main className="p-4 space-y-6">
        {tab==="dashboard" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Dashboard</h2>
            <div>SLA: {store.kpis.sla}% | Latency: {store.kpis.latencyMs}ms | Incidents: {store.kpis.incidents30d} | Vulns: {store.kpis.vulnOpen}</div>
          </div>
        )}

        {tab==="tickets" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Tickets</h2>
            <button onClick={addTicket} className="mb-2 px-2 py-1 border rounded flex items-center gap-1"><Plus className="w-4 h-4"/>Add</button>
            <table className="w-full text-sm">
              <thead><tr><th>Title</th><th>Severity</th><th>Status</th><th>Assignee</th><th>Created</th><th></th></tr></thead>
              <tbody>
                {store.tickets.map(t=>(
                  <tr key={t.id}>
                    <td><input value={t.title} onChange={e=>updateTicket(t.id,'title',e.target.value)} /></td>
                    <td>
                      <select value={t.severity} onChange={e=>updateTicket(t.id,'severity',e.target.value)}>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </td>
                    <td>
                      <select value={t.status} onChange={e=>updateTicket(t.id,'status',e.target.value)}>
                        <option>Open</option>
                        <option>In Progress</option>
                        <option>Closed</option>
                      </select>
                    </td>
                    <td>
                      <select value={t.assignee} onChange={e=>updateTicket(t.id,'assignee',e.target.value)}>
                        {store.staff.map(s=>(<option key={s}>{s}</option>))}
                      </select>
                    </td>
                    <td><input type="date" value={t.created} onChange={e=>updateTicket(t.id,'created',e.target.value)} /></td>
                    <td><button onClick={()=>removeTicket(t.id)}><Trash2 className="w-4 h-4 text-red-600"/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==="changes" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Change Control</h2>
            <button onClick={addChange} className="mb-2 px-2 py-1 border rounded flex items-center gap-1"><Plus className="w-4 h-4"/>Add</button>
            <table className="w-full text-sm">
              <thead><tr><th>Description</th><th>Risk</th><th>Status</th><th>Owner</th><th></th></tr></thead>
              <tbody>
                {store.changes.map(c=>(
                  <tr key={c.id}>
                    <td><input value={c.description} onChange={e=>updateChange(c.id,'description',e.target.value)} /></td>
                    <td>
                      <select value={c.risk} onChange={e=>updateChange(c.id,'risk',e.target.value)}>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </td>
                    <td>
                      <select value={c.status} onChange={e=>updateChange(c.id,'status',e.target.value)}>
                        <option>Planned</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </td>
                    <td>
                      <select value={c.owner} onChange={e=>updateChange(c.id,'owner',e.target.value)}>
                        {store.staff.map(s=>(<option key={s}>{s}</option>))}
                      </select>
                    </td>
                    <td><button onClick={()=>removeChange(c.id)}><Trash2 className="w-4 h-4 text-red-600"/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==="rcas" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Root Cause Analyses</h2>
            <button onClick={addRCA} className="mb-2 px-2 py-1 border rounded flex items-center gap-1"><Plus className="w-4 h-4"/>Add</button>
            <table className="w-full text-sm">
              <thead><tr><th>Incident</th><th>Impact</th><th>Root Cause</th><th>Corrective Action</th><th>Owner</th><th></th></tr></thead>
              <tbody>
                {store.rcas.map(r=>(
                  <tr key={r.id}>
                    <td><input value={r.incident} onChange={e=>updateRCA(r.id,'incident',e.target.value)} /></td>
                    <td>
                      <select value={r.impact} onChange={e=>updateRCA(r.id,'impact',e.target.value)}>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </td>
                    <td><input value={r.rootcause} onChange={e=>updateRCA(r.id,'rootcause',e.target.value)} /></td>
                    <td><input value={r.corrective} onChange={e=>updateRCA(r.id,'corrective',e.target.value)} /></td>
                    <td>
                      <select value={r.owner} onChange={e=>updateRCA(r.id,'owner',e.target.value)}>
                        {store.staff.map(s=>(<option key={s}>{s}</option>))}
                      </select>
                    </td>
                    <td><button onClick={()=>removeRCA(r.id)}><Trash2 className="w-4 h-4 text-red-600"/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==="flowchart" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Operational Flow</h2>
            <Mermaid chart={chart} />
          </div>
        )}
      </main>
    </div>
  );
}
