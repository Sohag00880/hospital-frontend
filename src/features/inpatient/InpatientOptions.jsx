"use client";
import {useState} from "react";
import {useAppSelector} from "@/store/hooks";
import {Button} from "@/components/ui/Button";
import {Input} from "@/components/ui/Input";
import {DataTable} from "@/components/ui/DataTable";
import {ErrorBox} from "./InpatientUI";
import {AssistantManager} from "./AssistantManager";
import {useInpatientOptionsQuery,useInpatientWriteMutation} from "./inpatientApi";
export function InpatientOptions({view="operations"}){
 const permissions=useAppSelector(s=>s.auth.permissions),allowed=permissions.includes("inpatient.view"),canManage=permissions.includes("inpatient.manage"),operation=view==="operations";
 const query=useInpatientOptionsQuery(undefined,{skip:!allowed,refetchOnMountOrArgChange:true}),[write,state]=useInpatientWriteMutation();
 const [name,setName]=useState(""),[editing,setEditing]=useState(null),[error,setError]=useState(null),[notice,setNotice]=useState("");
 if(!allowed)return <ErrorBox error="You do not have permission to view IPD setup."/>;
 if(!operation)return <div className="space-y-5"><h1 className="text-2xl font-semibold">IPD Assistants</h1><ErrorBox error={query.error}/><AssistantManager canManage={canManage} query={query}/></div>;
 return <div className="space-y-5"><h1 className="text-2xl font-semibold">{operation?"Operation names":"IPD Assistants"}</h1><ErrorBox error={query.error||error}/>{notice&&<p role="status" className="text-sm text-teal-700">{notice}</p>}
  {canManage&&<form className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-5" onSubmit={async e=>{e.preventDefault();setError(null);setNotice("");try{await write({path:operation?`operations${editing?`/${editing.id}`:""}`:"assistants",method:editing?"PATCH":"POST",body:operation?{name,...(editing?{expectedRevision:editing.revision}:{})}:{userId:name}}).unwrap();setName("");setEditing(null);setNotice(operation?"Operation saved.":"Hospital user added as an assistant.");}catch(err){setError(err);}}}><label className="min-w-60 flex-1 space-y-1.5 text-sm font-medium"><span className="block">{operation?"Operation name":"User ID"}</span><Input required maxLength={operation?150:100} value={name} onChange={e=>setName(e.target.value)} placeholder={operation?"e.g. Appendectomy":"Enter hospital user ID"} disabled={state.isLoading}/></label><Button type="submit" disabled={state.isLoading}>{state.isLoading?"Saving…":operation?editing?"Save changes":"Add operation":"Add assistant"}</Button>{editing&&<Button variant="outline" onClick={()=>{setEditing(null);setName("");}}>Cancel</Button>}</form>}
  <DataTable loading={query.isFetching} rows={query.currentData?.data?.[view]||[]} rowKey={r=>r.id} emptyTitle={operation?"No operation names created":"No assistants added"} columns={operation?[{key:"name",header:"Operation name",accessor:r=>r.name},...(canManage?[{key:"actions",header:"Actions",accessor:r=><div className="flex gap-2"><Button size="sm" variant="outline" disabled={state.isLoading} onClick={()=>{setEditing(r);setName(r.name);setError(null);}}>Edit</Button><Button size="sm" variant="outline" disabled={state.isLoading} onClick={async()=>{setError(null);try{await write({path:`operations/${r.id}`,method:"DELETE",body:{name:r.name,expectedRevision:r.revision}}).unwrap();if(editing?.id===r.id){setEditing(null);setName("");}setNotice("Operation deleted. Existing admissions retain their saved operation name.");}catch(err){setError(err);}}}>Delete</Button></div>}]:[])]:[{key:"name",header:"Assistant",accessor:r=>r.name},{key:"loginId",header:"User ID",accessor:r=>r.loginId}]}/>
 </div>;
}
