import {AdmissionEdit} from "@/features/inpatient/AdmissionEdit";
export const metadata={title:"Edit admission"};
export default async function Page({params}){const {id}=await params;return <AdmissionEdit id={id}/>;}
