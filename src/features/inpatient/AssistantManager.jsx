"use client";
import {useState} from "react";
import {Button} from "@/components/ui/Button";
import {Modal} from "@/components/ui/Modal";
import {Input} from "@/components/ui/Input";
import {DataTable} from "@/components/ui/DataTable";
import {ErrorBox} from "./InpatientUI";
import {useLazyAssistantLookupQuery,useInpatientWriteMutation} from "./inpatientApi";

export function AssistantManager({canManage,query}){
 const [userId,setUserId]=useState(""),[selected,setSelected]=useState(null),[error,setError]=useState(null),[notice,setNotice]=useState("");
 const [lookup,lookupState]=useLazyAssistantLookupQuery(),[write,state]=useInpatientWriteMutation();
 const [deleting,setDeleting]=useState(null),[editing,setEditing]=useState(null),[charge,setCharge]=useState("0.00"),[modalError,setModalError]=useState(null);
 const busy=lookupState.isFetching||state.isLoading;
 return <div className="space-y-5">
  <ErrorBox error={error}/>{notice&&<p role="status" className="text-sm text-teal-700">{notice}</p>}
  {canManage&&<section className="space-y-4 rounded-xl border bg-card p-5">
   <form className="flex flex-wrap items-end gap-3" onSubmit={async e=>{e.preventDefault();setSelected(null);setError(null);setNotice("");try{const result=await lookup(userId.trim()).unwrap();setSelected(result.data);}catch(err){setError(err);}}}>
    <label className="min-w-60 flex-1 space-y-1.5 text-sm font-medium"><span className="block">Hospital User ID</span><Input required maxLength={100} value={userId} disabled={busy} placeholder="Enter hospital user ID" onChange={e=>{setUserId(e.target.value);setSelected(null);setError(null);setNotice("");}}/></label>
    <Button type="submit" disabled={busy||!userId.trim()}>{lookupState.isFetching?"Searching…":"Search user"}</Button>
   </form>
   {selected&&<div className="space-y-3 rounded-lg border bg-muted/30 p-4">
    <dl className="grid gap-3 sm:grid-cols-2">{[["Name",selected.name],["User ID",selected.loginId],["Email",selected.email],["Phone",selected.phone]].map(([label,value])=><div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm font-medium">{value||"—"}</dd></div>)}</dl>
    <Button disabled={busy||selected.isAssistant} onClick={async()=>{setError(null);try{await write({path:"assistants",body:{userId:selected.id}}).unwrap();setSelected(null);setUserId("");setNotice("Hospital user added as an assistant.");}catch(err){setError(err);}}}>{selected.isAssistant?"Already an assistant":state.isLoading?"Saving…":"Add assistant"}</Button>
   </div>}
  </section>}
  <DataTable loading={query.isFetching} rows={query.currentData?.data?.assistants||[]} rowKey={r=>r.id} emptyTitle="No assistants added" columns={[
   {key:"name",header:"Assistant",accessor:r=>r.name},{key:"loginId",header:"User ID",accessor:r=>r.loginId},
   {key:"charge",header:"Default charge (BDT)",accessor:r=>Number(r.charge||0).toLocaleString("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2})},
   ...(canManage?[{key:"actions",header:"Actions",accessor:r=><div className="flex gap-2"><Button variant="outline" size="sm" disabled={busy} onClick={()=>{setEditing(r);setCharge(r.charge||"0.00");setModalError(null);}}>{Number(r.charge||0)>0?"Edit charge":"Add charge"}</Button><Button variant="outline" size="sm" disabled={busy} onClick={()=>{setDeleting(r);setModalError(null);}}>Delete</Button></div>}]:[])
  ]}/>
  {deleting&&<Modal open title="Delete assistant" onClose={busy?()=>{}:()=>setDeleting(null)}><p className="text-sm">Remove <strong>{deleting.name}</strong> from the assistant list? Existing admission records and bills will remain unchanged.</p><ErrorBox error={modalError instanceof Error?modalError.message:modalError}/><div className="mt-5 flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={()=>setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={async()=>{setModalError(null);try{await write({path:`assistants/${deleting.id}`,method:"DELETE"}).unwrap();setSelected(null);setDeleting(null);setNotice("Assistant removed.");}catch(err){setModalError(err);}}}>{busy?"Deleting...":"Confirm"}</Button></div></Modal>}
  {editing&&<Modal open title={`Charge: ${editing.name}`} onClose={busy?()=>{}:()=>setEditing(null)}><form className="space-y-4" onSubmit={async e=>{e.preventDefault();setModalError(null);try{let expectedRevision=editing.revision;if(!Number.isInteger(expectedRevision)||expectedRevision<1){const refreshed=await query.refetch().unwrap();const current=refreshed.data?.assistants?.find(row=>row.id===editing.id);if(!current)throw new Error("Assistant no longer exists. Refresh the page.");expectedRevision=current.revision;if(!Number.isInteger(expectedRevision)||expectedRevision<1)throw new Error("Assistant data is outdated. Restart the backend and refresh this page.");setEditing(previous=>({...previous,revision:expectedRevision}));}await write({path:`assistants/${editing.id}`,method:"PATCH",body:{charge,expectedRevision}}).unwrap();setEditing(null);setNotice("");}catch(err){setModalError(err);}}}><ErrorBox error={modalError instanceof Error?modalError.message:modalError}/><label className="block space-y-2 text-sm"><span>Default charge (BDT)</span><Input required type="number" min="0" max="999999999999.99" step="0.01" value={charge} disabled={busy} onChange={e=>setCharge(e.target.value)}/></label><div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={()=>setEditing(null)}>Cancel</Button><Button type="submit" disabled={busy}>{busy?"Saving...":"Save charge"}</Button></div></form></Modal>}
 </div>;
}
