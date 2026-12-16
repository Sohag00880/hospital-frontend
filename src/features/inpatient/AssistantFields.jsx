import {Select} from "@/components/ui/Select";
import {Input} from "@/components/ui/Input";
import {Button} from "@/components/ui/Button";
import {Plus,Trash2} from "lucide-react";
import {useId,useState} from "react";
const money=value=>Number(value||0).toLocaleString("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2});
export function AssistantFields({options=[],value=[],onChange,disabled=false,showCharges=true}){
 const prefix=useId();
 const [slots,setSlots]=useState(()=>[...new Set([...(showCharges?[1,2,3]:value.length?[]:[1]),...value.map(row=>row.position)])].sort((a,b)=>a-b));
 const total=value.reduce((sum,row)=>sum+Math.round(Number(row.charge??options.find(o=>o.id===row.assistantId)?.charge??0)*100),0)/100;
 return <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-3">{slots.map(position=>{
  const selected=value.find(row=>row.position===position),charge=selected?.charge??options.find(o=>o.id===selected?.assistantId)?.charge??"0.00";
  return <div className="space-y-3 rounded-xl border bg-muted/20 p-4 text-sm" key={position}><label htmlFor={`${prefix}-${position}`} className="block font-medium">Assistant {position===1?"1st":position===2?"2nd":position===3?"3rd":position}</label><Select id={`${prefix}-${position}`} disabled={disabled} value={selected?.assistantId||""} onChange={e=>onChange([...value.filter(row=>row.position!==position),...(e.target.value?[{position,assistantId:e.target.value,charge:options.find(o=>o.id===e.target.value)?.charge||"0.00"}]:[])])}><option value="">None</option>{options.map(row=><option key={row.id} value={row.id} disabled={value.some(item=>item.assistantId===row.id&&item.position!==position)}>{row.name} ({row.loginId})</option>)}</Select>
   {showCharges&&selected&&<div className="space-y-1.5"><label htmlFor={`${prefix}-charge-${position}`} className="block text-xs text-muted-foreground">Assistant {position} charge (BDT)</label><Input id={`${prefix}-charge-${position}`} type="number" required min="0" max="999999999999.99" step="0.01" disabled={disabled} value={charge} onChange={e=>onChange(value.map(row=>row.position===position?{...row,charge:e.target.value}:row))}/></div>}
  <Button variant="ghost" size="sm" disabled={disabled} onClick={()=>{onChange(value.filter(row=>row.position!==position));setSlots(old=>old.filter(item=>item!==position));}}><Trash2 className="h-3.5 w-3.5"/>Remove</Button></div>;
 })}</div><Button variant="outline" disabled={disabled} onClick={()=>setSlots(old=>[...old,Math.max(0,...old,...value.map(row=>row.position))+1])}><Plus className="h-4 w-4"/>Add assistant</Button>{showCharges&&<><div className="flex justify-between gap-3 rounded-xl bg-emerald-500/10 p-4 text-sm"><span>Total assistant charges (added to bill)</span><strong className="tabular-nums">BDT {money(Number.isFinite(total)?total:0)}</strong></div><p className="text-xs text-muted-foreground">One-time fees for this admission. Changing a fee here applies only to this patient.</p></>}</div>;
}
