import {Suspense} from "react";
import {IpdChargeEditorPage} from "@/features/billing/IpdChargeEditorPage";
export const metadata={title:"Edit patient bill charges"};
export default function Page(){return <Suspense fallback={<p>Loading charges…</p>}><IpdChargeEditorPage/></Suspense>;}
