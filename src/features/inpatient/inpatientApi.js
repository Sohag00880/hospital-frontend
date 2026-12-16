import {baseApi} from "@/store/api/baseApi";
const tags=["Inpatient"];
export const inpatientApi=baseApi.enhanceEndpoints({addTagTypes:[...tags,"IpdBill"]}).injectEndpoints({endpoints:builder=>({
 inpatientOptions:builder.query({query:()=>"/inpatient/options",providesTags:tags}),
 admissionDetail:builder.query({query:id=>`/inpatient/admissions/${id}`,providesTags:tags}),
 assistantLookup:builder.query({query:userId=>({url:"/inpatient/assistants/lookup",params:{userId}}),providesTags:tags}),
 inpatientSetup:builder.query({query:()=>"/inpatient/setup",providesTags:(_data,_error,mode)=>mode==="manual"?[]:tags}),
 inpatientCensus:builder.query({query:params=>({url:"/inpatient/admissions",params})}),
 inpatientWrite:builder.mutation({query:({path,method="POST",body})=>({url:`/inpatient/${path}`,method,body}),invalidatesTags:(_data,error,arg)=>error?[]:(arg.path==="admissions"||/^admissions\/[^/]+$/.test(arg.path))?[...tags,"Patients","IpdBill"]:tags}),
})});
export const queryOptions={refetchOnMountOrArgChange:true,refetchOnFocus:true,refetchOnReconnect:true,pollingInterval:30000};
export const manualQueryOptions={refetchOnMountOrArgChange:true,refetchOnFocus:true,refetchOnReconnect:false,pollingInterval:0};




export const {useAdmissionDetailQuery,useLazyAssistantLookupQuery,useInpatientOptionsQuery,useInpatientSetupQuery,useInpatientCensusQuery,useInpatientWriteMutation}=inpatientApi;
