"use client";
import {useState} from "react";
import {BadgeCheck,Settings2} from "lucide-react";
import {Button} from "@/components/ui/Button";
import {Input} from "@/components/ui/Input";
import {Textarea} from "@/components/ui/Textarea";
import {Modal} from "@/components/ui/Modal";
import {ErrorBox} from "@/features/inpatient/InpatientUI";
import {useIpdSaveMutation} from "./ipdApi";
import {money} from "./IpdPrint";

export function IpdAgreement({data,canManage}){
 const [editing,setEditing]=useState(false),plan=data.agreement;
 const closed=Boolean(data.account.closedAt)||data.admission.status==="discharged";
 return <section className="space-y-4 rounded-2xl border border-emerald-300/60 bg-card p-5 sm:p-6" aria-label="Contract amount">
  <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-700 dark:text-emerald-400"><BadgeCheck className="h-5 w-5"/></div><div><h3 className="font-semibold">Contract amount</h3><p className="mt-1 text-sm text-muted-foreground">Medicine, laboratory, ICU and extra stay charges are billed separately.</p></div></div>{canManage&&!closed&&<Button variant="outline" disabled={editing} onClick={()=>setEditing(true)}><Settings2 className="h-4 w-4"/>{plan?.enabled?"Edit contract amount":"Set contract amount"}</Button>}</div>
  {plan?.enabled?<>
   <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-500/10 px-4 py-4"><div><p className="text-xs text-muted-foreground">Contract amount</p><p className="mt-1 text-2xl font-semibold tabular-nums">BDT {money(plan.amount)}</p></div><span className="rounded-full border border-emerald-300/60 bg-card px-3 py-1.5 text-sm">{plan.includedDays} stay day(s) included</span></div>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Actual covered charges",plan.coveredCharges],["Separate charges",plan.separateCharges],["Package discount",plan.packageDiscount],["Payable bill",data.summary.net]].map(([title,value])=><div key={title} className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{title}</p><p className="mt-2 font-semibold tabular-nums">BDT {money(value)}</p></div>)}</div>
   {(Number(plan.regularDiscount)>0||Number(plan.dischargeDiscount)>0)&&<div className="flex flex-wrap gap-4 text-xs text-muted-foreground"><span>Other discount: BDT {money(plan.regularDiscount)}</span><span>Discharge discount: BDT {money(plan.dischargeDiscount)}</span></div>}
   {plan.note&&<p className="whitespace-pre-wrap rounded-lg bg-muted/30 p-3 text-sm">{plan.note}</p>}
  </>:<p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No contract amount set. Standard service charges apply.</p>}
  {editing&&<AgreementDialog data={data} onClose={()=>setEditing(false)}/>}
 </section>;
}
function AgreementDialog({data,onClose}){
 const plan=data.agreement,[enabled,setEnabled]=useState(true),[amount,setAmount]=useState(plan?.amount||""),[days,setDays]=useState(String(plan?.includedDays||1)),[note,setNote]=useState(plan?.note||""),[error,setError]=useState(null),[save,state]=useIpdSaveMutation();
 const [requestKey]=useState(()=>crypto.randomUUID()),[revision]=useState(data.account.revision);
 return <Modal open title="Contract amount" size="lg" onClose={state.isLoading?()=>{}:onClose}><form className="space-y-5" onSubmit={async e=>{e.preventDefault();setError(null);try{await save({id:data.admission.id,action:"agreement",requestKey,expectedRevision:revision,amount:enabled?amount:null,includedDays:enabled?Number(days):null,description:note}).unwrap();onClose();}catch(err){setError(err);}}}>
  <ErrorBox error={error}/>
  <fieldset disabled={state.isLoading} className="space-y-4">
   {plan?.enabled&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/>Use contract amount for this bill</label>}
   {enabled&&<><div className="grid gap-4 sm:grid-cols-2"><label className="block space-y-2 text-sm font-medium"><span>Contract amount (BDT)</span><Input required type="number" min="0.01" max="999999999999.99" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 20000"/></label><label className="block space-y-2 text-sm font-medium"><span>Included stay days</span><Input required type="number" min="1" max="3650" step="1" value={days} onChange={e=>setDays(e.target.value)}/></label></div></>}
   <label className="block space-y-2 text-sm"><span>Contract note (optional)</span><Textarea maxLength={400} rows={2} value={note} onChange={e=>setNote(e.target.value)} placeholder="Details agreed with the patient"/></label>
   {data.account.finalizedAt&&<p className="text-sm text-amber-700 dark:text-amber-300">Saving will reopen this finalized bill for review.</p>}
  </fieldset>
  <div className="flex justify-end gap-2"><Button variant="outline" disabled={state.isLoading} onClick={onClose}>Cancel</Button><Button type="submit" disabled={state.isLoading}>{state.isLoading?"Saving...":enabled?"Save contract amount":"Remove contract amount"}</Button></div>
 </form></Modal>;
}
