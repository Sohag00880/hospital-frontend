"use client";
import {useAppSelector} from "@/store/hooks";
import {ErrorBox} from "@/features/inpatient/InpatientUI";
import {HospitalCharges} from "./IpdCharges";
export function ServiceChargesPage(){
 const permissions=useAppSelector(s=>s.auth.permissions);
 if(!permissions.includes("billing.view")||!permissions.includes("inpatient.view"))return <ErrorBox error="You do not have permission to view service charges."/>;
 return <HospitalCharges canManage={permissions.includes("billing.approve")}/>;
}
