import {baseApi} from "@/store/api/baseApi";
const refresh=(_result,error)=>error?[]:["Laboratory"];
export const laboratoryApi=baseApi.injectEndpoints({endpoints:builder=>({
  labTestCategories:builder.query({query:()=>"/laboratory/test-categories",providesTags:["LabTestCategories"]}),
  labTestGroups:builder.query({query:params=>({url:"/laboratory/test-groups",params}),providesTags:["LabTestGroups"]}),
  saveLabTestGroup:builder.mutation({query:({id,...body})=>({url:id?`/laboratory/test-groups/${id}`:"/laboratory/test-groups",method:id?"PATCH":"POST",body}),invalidatesTags:(_result,error)=>error?[]:["LabTestGroups","LabTests"]}),
  deleteLabTestGroup:builder.mutation({query:id=>({url:`/laboratory/test-groups/${id}`,method:"DELETE"}),invalidatesTags:(_result,error)=>error?[]:["LabTestGroups","LabTests"]}),
  saveLabTestCategory:builder.mutation({query:({id,...body})=>({url:id?`/laboratory/test-categories/${id}`:"/laboratory/test-categories",method:id?"PATCH":"POST",body}),invalidatesTags:(_result,error)=>error?[]:["LabTestCategories","LabTests"]}),
  deleteLabTestCategory:builder.mutation({query:id=>({url:`/laboratory/test-categories/${id}`,method:"DELETE"}),invalidatesTags:(_result,error)=>error?[]:["LabTestCategories","LabTests"]}),
  labTests:builder.query({query:params=>({url:"/laboratory/tests",params}),providesTags:["LabTests"]}),
  patientLabAppointments:builder.query({query:params=>({url:"/laboratory/patient-appointments",params}),providesTags:["Appointments","Patients"]}),
  saveLabTest:builder.mutation({query:({id,...body})=>({url:id?`/laboratory/tests/${id}`:"/laboratory/tests",method:id?"PATCH":"POST",body}),invalidatesTags:(_result,error)=>error?[]:["LabTests"]}),
  editLabOrder:builder.mutation({query:({id,...body})=>({url:`/laboratory/orders/${id}`,method:"PATCH",body}),invalidatesTags:(_r,error)=>error?[]:["Laboratory","Patients","Appointments","Billing"]}),
  labOrders:builder.query({query:params=>({url:"/laboratory/orders",params}),providesTags:["Laboratory"]}),
  labOrder:builder.query({query:id=>`/laboratory/orders/${id}`,providesTags:["Laboratory"]}),
  createLabOrder:builder.mutation({query:body=>({url:"/laboratory/orders",method:"POST",body}),invalidatesTags:(_result,error)=>error?[]:["Laboratory","Appointments","Inpatient","Billing"]}),
  collectAllLabSamples:builder.mutation({query:({id,...body})=>({url:`/laboratory/orders/${id}/collect-samples`,method:"POST",body}),invalidatesTags:refresh}),
  labSampleAction:builder.mutation({query:({id,sampleId,action,...body})=>({url:`/laboratory/orders/${id}/samples/${sampleId}/${action}`,method:"POST",body}),invalidatesTags:refresh}),
  radiologyBookings:builder.query({query:params=>({url:"/laboratory/radiology-bookings",params}),providesTags:["Laboratory"]}),
  updateRadiologyBookingStatus:builder.mutation({query:({id,itemId,...body})=>({url:`/laboratory/orders/${id}/items/${itemId}/booking-status`,method:"PATCH",body}),invalidatesTags:refresh}),
  saveLabItemResult:builder.mutation({query:({id,itemId,...body})=>({url:`/laboratory/orders/${id}/items/${itemId}/results`,method:"PUT",body}),invalidatesTags:refresh}),
  saveLabResults:builder.mutation({query:({id,...body})=>({url:`/laboratory/orders/${id}/results`,method:"PUT",body}),invalidatesTags:refresh}),
  labAction:builder.mutation({query:({id,action,...body})=>({url:`/laboratory/orders/${id}/${action}`,method:"POST",body}),invalidatesTags:refresh}),
  labDocument:builder.query({query:({id,sampleId,kind,itemIds})=>itemIds?({url:`/laboratory/orders/${id}/item-report`,params:{itemIds:itemIds.join(",")}}):`/laboratory/orders/${id}/${sampleId?`samples/${sampleId}/label`:kind==="order"?"order-slip":"report"}`,providesTags:["Laboratory"]}),
})});
export const {usePatientLabAppointmentsQuery,useRadiologyBookingsQuery,useUpdateRadiologyBookingStatusMutation,useCollectAllLabSamplesMutation,useEditLabOrderMutation,useSaveLabItemResultMutation,useLabTestCategoriesQuery,useSaveLabTestCategoryMutation,useDeleteLabTestCategoryMutation,useLabTestGroupsQuery,useSaveLabTestGroupMutation,useDeleteLabTestGroupMutation,useLabTestsQuery,useSaveLabTestMutation,useLabOrdersQuery,useLabOrderQuery,useCreateLabOrderMutation,useLabSampleActionMutation,useSaveLabResultsMutation,useLabActionMutation,useLabDocumentQuery}=laboratoryApi;
export const labQueryOptions={refetchOnMountOrArgChange:true};
