import {baseApi} from "@/store/api/baseApi";
export const locationsApi=baseApi.injectEndpoints({endpoints:builder=>({
 locationDistricts:builder.query({query:()=>({url:"/locations/districts",cache:"no-store"}),keepUnusedDataFor:86400}),
 locationUpazilas:builder.query({query:districtId=>({url:"/locations/upazilas",params:{districtId},cache:"no-store"}),keepUnusedDataFor:86400}),
 locationUnions:builder.query({query:upazilaId=>({url:"/locations/unions",params:{upazilaId},cache:"no-store"}),keepUnusedDataFor:86400}),
})});
export const {useLocationDistrictsQuery,useLocationUpazilasQuery,useLocationUnionsQuery}=locationsApi;
