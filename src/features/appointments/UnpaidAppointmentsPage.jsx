"use client";
import { useEffect, useState } from "react";
import { Eye, Printer, Search } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { BookingDetails } from "./BookingDetails";
import { AppointmentPrint } from "./AppointmentPrint";
import { queryOptions, useSetAppointmentPrintPermissionMutation, useUnpaidAppointmentsQuery } from "./appointmentsApi";

const money=value=>value==null?"Not recorded":`BDT ${Number(value).toLocaleString("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const ErrorBox=({error})=>error?<p role="alert" className="rounded-md border border-destructive/30 p-3 text-sm text-destructive">{typeof error==="string"?error:error.data?.error?.message||"The request could not be completed."}</p>:null;
export function UnpaidAppointmentsPage(){
 const permissions=useAppSelector(s=>s.auth.permissions),canView=permissions.includes("appointment.view"),canGrant=permissions.includes("billing.create");
 const [search,setSearch]=useState(""),[debounced,setDebounced]=useState(""),[page,setPage]=useState(1),[dialog,setDialog]=useState(null),[notice,setNotice]=useState(""),[error,setError]=useState(null);
 useEffect(()=>{const timer=setTimeout(()=>{setDebounced(search);setPage(1);},300);return()=>clearTimeout(timer);},[search]);
 const records=useUnpaidAppointmentsQuery({search:debounced,page,pageSize:20},{...queryOptions,skip:!canView});
 const [changePermission,permissionState]=useSetAppointmentPrintPermissionMutation();
 const data=records.currentData?.data;
 const grant=async row=>{setError(null);setNotice("");try{await changePermission({id:row.id,allowPrintWithDue:!row.allowPrintWithDue,expectedRevision:row.printPermissionRevision}).unwrap();setNotice(`${row.patientName}: print permission ${row.allowPrintWithDue?"revoked":"allowed"}.`);}catch(failure){setError(failure);}};
 const columns=[
  {key:"patient",header:"Patient",accessor:row=><div><p className="font-medium">{row.patientName}</p><p className="font-mono text-xs text-muted-foreground">{row.mrn}</p></div>},
  {key:"phone",header:"Phone",accessor:row=>row.phone||"-"},
  {key:"appointment",header:"Appointment",accessor:row=><div>{row.date}<p className="text-xs text-muted-foreground">{row.doctorName} · {row.serialNumber??row.estimatedSerialNumber??"No serial"}</p></div>},
  {key:"amount",header:"Amount",accessor:row=>money(row.amount)},
  {key:"note",header:"Note / reason",accessor:row=>row.paymentNote||"-"},
  {key:"permission",header:"Print permission",accessor:row=><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${row.allowPrintWithDue?"bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300":"bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300"}`}>{row.allowPrintWithDue?"Allowed":"Blocked"}</span>},
  {key:"actions",header:"Actions",accessor:row=><div className="flex items-center gap-2"><Button size="icon" variant="outline" aria-label={`View ${row.patientName}`} title="View appointment" onClick={()=>setDialog({type:"view",row})}><Eye className="h-4 w-4 text-sky-700"/></Button>{canGrant&&<Button size="sm" variant={row.allowPrintWithDue?"outline":"primary"} disabled={permissionState.isLoading} onClick={()=>grant(row)}>{row.allowPrintWithDue?"Revoke print":"Allow print"}</Button>}<Button size="icon" aria-label={`Print ${row.patientName}`} title={row.allowPrintWithDue?"Print appointment":"Allow printing first"} disabled={!row.allowPrintWithDue} className="bg-teal-700 text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40" onClick={()=>setDialog({type:"print",row})}><Printer className="h-4 w-4"/></Button></div>},
 ];
 if(!canView)return <p role="alert">You do not have permission to view appointments.</p>;
 return <div className="space-y-5"><PageHeader title="Unpaid Appointments" description="Unpaid appointments cannot be printed until a user with billing permission allows printing."/>
  <Card><label htmlFor="unpaid-appointment-search" className="mb-2 block text-sm font-medium">Search patient</label><div className="relative max-w-lg"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input id="unpaid-appointment-search" className="pl-9" placeholder="Name, patient ID / MRN or phone" value={search} onChange={event=>{setSearch(event.target.value);setPage(1);}}/></div></Card>
  {notice&&<p role="status" className="rounded-md bg-muted p-3 text-sm">{notice}</p>}<ErrorBox error={error}/><ErrorBox error={records.isError&&records.error}/>
  <DataTable columns={columns} rows={data?.items||[]} rowKey={row=>row.id} loading={!data&&records.isFetching} emptyTitle={debounced?"No matching unpaid appointments":"No unpaid appointments"}/>
  {data&&<div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{data.total} unpaid appointments · Page {page}</p><div className="flex gap-2"><Button variant="outline" disabled={page===1||records.isFetching} onClick={()=>setPage(value=>value-1)}>Previous</Button><Button variant="outline" disabled={page*20>=data.total||records.isFetching} onClick={()=>setPage(value=>value+1)}>Next</Button></div></div>}
  {dialog?.type==="view"&&<BookingDetails row={dialog.row} age={dialog.row.ageYears??"Not recorded"} canViewProfile={permissions.includes("patient.view")} onClose={()=>setDialog(null)}/>}
  {dialog?.type==="print"&&<AppointmentPrint id={dialog.row.id} onClose={()=>setDialog(null)}/>}
 </div>;
}
