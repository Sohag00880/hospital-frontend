"use client";
import {createPortal} from "react-dom";
import {useEffect,useRef} from "react";
import {Modal} from "@/components/ui/Modal";
import {Button} from "@/components/ui/Button";
import {useAdmissionDetailQuery} from "./inpatientApi";
import {ErrorBox,dateTime,label} from "./InpatientUI";
export function AdmissionView({id,onClose,autoPrint=false}){
 const query=useAdmissionDetailQuery(id,{refetchOnMountOrArgChange:true}),data=query.currentData?.data,a=data?.admission;
 const printed=useRef(false);
 useEffect(()=>{if(!autoPrint||!data||query.isFetching||query.error||printed.current)return;const timer=setTimeout(()=>{printed.current=true;window.print();},100);return()=>clearTimeout(timer);},[autoPrint,data,query.isFetching,query.error]);
 const content=data&&<article className="space-y-5 text-sm">
  <header className="border-b pb-3"><h2 className="text-xl font-bold">{a.hospitalName}</h2><h3 className="mt-1 font-semibold">IPD Admission Details</h3><p className="mt-1 font-mono">{a.admissionNumber}</p></header>
  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">{[
   ["Patient name",a.patientName],["Patient ID / MRN",a.mrn],["Age (recorded)",a.ageYears!=null?`${a.ageYears} years`:null],["Sex",a.sex],["Blood group",a.bloodGroup],["Phone",a.phone],["Contact name",a.contactName],["Father's name",a.fatherName],["Mother's name",a.motherName],["Occupation",a.occupation],["Status",label(a.status)],["Admitted on",dateTime(a.admittedAt)],["Discharged on",a.dischargedAt?dateTime(a.dischargedAt):null],["Consultant",a.doctorName],["Ward / room / bed",[a.wardName,a.roomName,a.bedName].filter(Boolean).join(" / ")||(a.status==="admitted"?"Awaiting bed":"Released")],["Operation",a.operationName],["Reason for admission",a.reason]
  ].map(([title,value])=><div key={title} className="break-words"><dt className="text-xs text-muted-foreground">{title}</dt><dd className="mt-1 whitespace-pre-wrap font-medium">{value||"—"}</dd></div>)}</dl>
  <section className="border-t pt-3"><h3 className="font-semibold">Assistants</h3>{data.assistants.length?<ul className="mt-2 space-y-1">{data.assistants.map(row=><li key={row.position}>Assistant {row.position}: {row.name} ({row.loginId}) ? BDT {Number(row.charge||0).toFixed(2)}</li>)}</ul>:<p className="mt-2">No assistants assigned.</p>}</section>
 </article>;
 return <><Modal open title="Admission details" size="xl" onClose={onClose}>
  <style>{`@media print{body>*:not(#admission-print-root){display:none!important}body>#admission-print-root{display:block!important;background:white;color:black;padding:20px}#admission-print-root dl{display:grid;grid-template-columns:1fr 1fr}#admission-print-root dl>div{break-inside:avoid}#admission-print-root .text-muted-foreground{color:#555}}`}</style>
  <div className="max-h-[70vh] overflow-auto"><ErrorBox error={query.error}/>{query.isFetching?<p role="status">Loading admission details…</p>:content}</div>
  <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Close</Button><Button disabled={!data||query.isFetching||Boolean(query.error)} onClick={()=>window.print()}>Print / Save PDF</Button></div>
 </Modal>{data&&createPortal(<div id="admission-print-root" className="hidden">{content}</div>,document.body)}</>;
}
