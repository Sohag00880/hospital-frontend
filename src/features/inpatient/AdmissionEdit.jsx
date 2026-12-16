"use client";
import {useId,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useAppSelector} from "@/store/hooks";
import {Button} from "@/components/ui/Button";
import {Input} from "@/components/ui/Input";
import {Select} from "@/components/ui/Select";
import {Textarea} from "@/components/ui/Textarea";
import {AssistantFields} from "./AssistantFields";
import {ErrorBox,bedLabel} from "./InpatientUI";
import {useInpatientSetupQuery,useAdmissionDetailQuery,useInpatientOptionsQuery,useInpatientWriteMutation} from "./inpatientApi";
function Field({title,children}){const id=useId();return <div className="space-y-2"><label htmlFor={id} className="block text-sm font-medium">{title}</label>{children(id)}</div>;}
function EditForm({id,data,options,setup,canEditPatient}){
 const router=useRouter(),a=data.admission;
 const [patient,setPatient]=useState(()=>Object.fromEntries(["firstName","lastName","phone","ageYears","sex","address","contactName","fatherName","motherName","occupation"].map(key=>[key,a[key]??(key==="sex"?"unknown":"")])));
 const [bedId,setBedId]=useState(a.bedId||""),[doctorId,setDoctorId]=useState(a.doctorId||""),[reason,setReason]=useState(a.reason||""),[operationId,setOperationId]=useState(a.operationId||""),[assistants,setAssistants]=useState(()=>data.assistants.map(({assistantId,position})=>({assistantId,position}))),[error,setError]=useState(null);
 const [save,state]=useInpatientWriteMutation();
 const operations=[...options.operations,...(a.operationId&&!options.operations.some(o=>o.id===a.operationId)?[{id:a.operationId,name:a.operationName}]:[])];
 const doctors=setup.staff.filter(row=>row.isDoctor);if(a.doctorId&&!doctors.some(row=>row.id===a.doctorId))doctors.push({id:a.doctorId,name:a.doctorName});
 const choices=[...options.assistants,...data.assistants.filter(row=>!options.assistants.some(o=>o.id===row.assistantId)).map(row=>({...row,id:row.assistantId}))];
 const change=(key,value)=>setPatient(old=>({...old,[key]:value}));
 const text=(key,title,max=200,required=false)=><Field key={key} title={title}>{fieldId=><Input id={fieldId} required={required} maxLength={max} value={patient[key]} onChange={e=>change(key,e.target.value)}/>}</Field>;
 return <form className="space-y-6" onSubmit={async e=>{e.preventDefault();setError(null);try{
  const body={expectedRevision:a.revision,expectedBillRevision:data.billRevision,reason,doctorId,bedId:bedId||null,operationId:operationId||null,assistants:assistants.map(({assistantId,position})=>({assistantId,position}))};
  if(canEditPatient)body.patient={...patient,ageYears:patient.ageYears===""?null:Number(patient.ageYears),expectedRevision:a.patientRevision};
  await save({path:`admissions/${id}`,method:"PATCH",body}).unwrap();router.push("/inpatient");
 }catch(err){setError(err);}}}>
  <ErrorBox error={error}/>
  <fieldset disabled={state.isLoading} className="space-y-6">
   <section className="rounded-2xl border bg-card p-5 sm:p-6"><h2 className="text-lg font-semibold">Patient details</h2><p className="mt-1 text-xs text-muted-foreground">MRN {a.mrn} ? {a.admissionNumber}</p>{!canEditPatient&&<p className="mt-3 text-sm text-muted-foreground">Patient details require permission to edit patient records.</p>}<fieldset disabled={!canEditPatient} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {text("firstName","First name",100,true)}{text("lastName","Last name",100)}{text("phone","Phone",30)}
    <Field title="Age (years)">{fieldId=><Input id={fieldId} type="number" min="0" max="130" step="1" value={patient.ageYears} onChange={e=>change("ageYears",e.target.value)}/>}</Field>
    <Field title="Sex">{fieldId=><Select id={fieldId} value={patient.sex} onChange={e=>change("sex",e.target.value)}>{["unknown","male","female","other"].map(value=><option key={value} value={value}>{value[0].toUpperCase()+value.slice(1)}</option>)}</Select>}</Field>
    <div className="sm:col-span-2 lg:col-span-3"><Field title="Address">{fieldId=><Textarea id={fieldId} rows={2} maxLength={255} value={patient.address} onChange={e=>change("address",e.target.value)}/>}</Field></div>
   </fieldset></section>
   <section className="rounded-2xl border bg-card p-5 sm:p-6"><h2 className="text-lg font-semibold">Contact & family details</h2><fieldset disabled={!canEditPatient} className="mt-5 grid gap-4 sm:grid-cols-2">{text("contactName","Contact name",200,true)}{text("fatherName","Father name")}{text("motherName","Mother name")}{text("occupation","Profession",120)}</fieldset></section>
   <section className="rounded-2xl border bg-card p-5 sm:p-6"><h2 className="text-lg font-semibold">Admission details</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">
    <Field title="Admitting doctor">{fieldId=><Select id={fieldId} required value={doctorId} onChange={e=>setDoctorId(e.target.value)}>{doctors.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</Select>}</Field>
    <Field title="Bed allocation">{fieldId=><Select id={fieldId} value={bedId} onChange={e=>setBedId(e.target.value)}><option value="">Allocate later / No bed</option>{setup.beds.filter(b=>b.id===a.bedId||(b.status==="available"&&!b.admissionId)).map(b=><option key={b.id} value={b.id}>{bedLabel(b)}{b.id===a.bedId?" (Current)":""}</option>)}</Select>}</Field>
    <Field title="Operation name">{fieldId=><Select id={fieldId} value={operationId} onChange={e=>setOperationId(e.target.value)}><option value="">None</option>{operations.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</Select>}</Field>
    <div className="sm:col-span-2"><Field title="Reason for admission">{fieldId=><Textarea id={fieldId} rows={3} maxLength={4000} value={reason} onChange={e=>setReason(e.target.value)}/>}</Field></div>
   </div></section>
   <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6"><div><h2 className="text-lg font-semibold">Assistants</h2><p className="mt-1 text-sm text-muted-foreground">Add or remove assistants for this admission.</p></div><AssistantFields options={choices} value={assistants} onChange={setAssistants} showCharges={false}/></section>
  </fieldset>
  <div className="sticky bottom-0 flex justify-end gap-3 rounded-xl border bg-card p-4 shadow-sm"><Button variant="outline" disabled={state.isLoading} onClick={()=>router.push("/inpatient")}>Cancel</Button><Button type="submit" disabled={state.isLoading}>{state.isLoading?"Saving...":"Save changes"}</Button></div>
 </form>;
}
export function AdmissionEdit({id}){
 const permissions=useAppSelector(s=>s.auth.permissions),allowed=permissions.includes("inpatient.view")&&permissions.includes("inpatient.admit"),canEditPatient=permissions.includes("patient.view")&&permissions.includes("patient.update");
 const detail=useAdmissionDetailQuery(id,{skip:!allowed,refetchOnMountOrArgChange:true}),options=useInpatientOptionsQuery(undefined,{skip:!allowed,refetchOnMountOrArgChange:true}),setup=useInpatientSetupQuery("manual",{skip:!allowed,refetchOnMountOrArgChange:true});
 const data=detail.currentData?.data;
 if(!allowed)return <ErrorBox error="You do not have permission to edit admissions."/>;
 return <div className="mx-auto max-w-6xl space-y-6"><header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/60 bg-gradient-to-br from-emerald-500/10 via-card to-card p-6"><div><p className="text-xs font-medium uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Inpatient care</p><h1 className="mt-2 text-2xl font-semibold">Edit admission</h1><p className="mt-2 text-sm text-muted-foreground">Review and update patient and admission details.</p></div><Link className="rounded-lg border bg-card px-4 py-2 text-sm" href="/inpatient">Back to admissions</Link></header><ErrorBox error={detail.error||options.error||setup.error}/>{detail.isFetching||options.isFetching||setup.isFetching?<p role="status">Loading admission...</p>:data&&options.currentData&&setup.currentData&&(data.admission.status==="admitted"?<EditForm key={`${id}-${data.admission.revision}`} id={id} data={data} options={options.currentData.data} setup={setup.currentData.data} canEditPatient={canEditPatient}/>:<p className="rounded-xl border bg-card p-5">Discharged admissions cannot be edited.</p>)}</div>;
}
