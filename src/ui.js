export const APP_BG  = "#09090f";
export const SURFACE = "#12121e";
export const BORDER  = "#1e1e30";
export const TEXT    = "#e2e8f0";
export const MUTED   = "#64748b";
export const DIMMER  = "#334155";
export const MONO    = "'Menlo','Monaco','Courier New',monospace";
export const SANS    = "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";

export const card  = { background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:10, padding:"12px 14px", marginBottom:6 };
export const modal = { position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"flex-end", zIndex:1000 };
export const panel = { width:"100%", maxWidth:480, margin:"0 auto", background:"#1a1a2e", borderRadius:"18px 18px 0 0", padding:"20px 18px calc(32px + env(safe-area-inset-bottom))", maxHeight:"85vh", overflowY:"auto", boxSizing:"border-box" };
export const label = { fontSize:11, letterSpacing:2, color:MUTED, textTransform:"uppercase", display:"block", marginBottom:10 };

export function typeTag(type) {
  const map = { bonus:["#fbbf24","#78350f"], powerup:["#60a5fa","#1e3a5f"], curse:["#f87171","#7f1d1d"] };
  const [fg, bg] = map[type] || ["#94a3b8","#1e293b"];
  return { fontSize:10, padding:"2px 7px", borderRadius:4, background:bg+"60", color:fg };
}
