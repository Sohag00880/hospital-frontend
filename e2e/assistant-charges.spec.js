const {test,expect}=require("@playwright/test");
const a="11111111-1111-4111-8111-111111111111",b="22222222-2222-4222-8222-222222222222";
async function install(page){
 const rows=[{id:a,userId:a,name:"Assistant A",loginId:"U001",charge:"100.10",revision:1},{id:b,userId:b,name:"Assistant B",loginId:"U002",charge:"50.20",revision:1}],writes=[];
 await page.route("**/api/v1/**",async route=>{
  const req=route.request(),path=new URL(req.url()).pathname.replace(/^.*\/api\/v1/,""),send=data=>route.fulfill({contentType:"application/json",body:JSON.stringify({success:true,data})});
  if(path.startsWith("/auth/"))return send({user:{id:a,tenantId:b,fullName:"Admin"},accessToken:"fixture",permissions:["inpatient.view","inpatient.manage","inpatient.admit","patient.view","patient.create","billing.view","billing.create"],roles:["staff"]});
  if(path==="/branding/appearance")return send({displayName:"Test Hospital"});
  if(path==="/inpatient/options")return send({assistants:rows,operations:[]});
  if(path==="/inpatient/setup")return send({wards:[],rooms:[],beds:[],staff:[]});
  if(path.startsWith("/inpatient/assistants/")&&req.method()!=="GET"){
   const body=req.method()==="DELETE"?null:req.postDataJSON();writes.push({method:req.method(),body});
   const index=rows.findIndex(r=>path.endsWith(r.id));if(req.method()==="DELETE")rows.splice(index,1);else Object.assign(rows[index],body,{revision:rows[index].revision+1});return send({id:a});
  }
  return send(null);
 });return {writes};
}
test("assistant deletion needs confirmation and default fees are editable",async({page})=>{
 const {writes}=await install(page);await page.goto("/inpatient/assistants");
 await page.getByRole("button",{name:"Delete",exact:true}).first().click();
 let dialog=page.getByRole("dialog");await expect(dialog).toBeVisible();expect(writes).toHaveLength(0);
 await dialog.getByRole("button",{name:"Cancel",exact:true}).click();expect(writes).toHaveLength(0);
 await page.getByRole("button",{name:"Edit charge",exact:true}).first().click();dialog=page.getByRole("dialog");
 await dialog.getByLabel("Default charge (BDT)",{exact:true}).fill("125.35");await dialog.getByRole("button",{name:"Save charge",exact:true}).click();await expect(dialog).toHaveCount(0);expect(writes[0].body.charge).toBe("125.35");
 await page.getByRole("button",{name:"Delete",exact:true}).first().click();dialog=page.getByRole("dialog");await dialog.getByRole("button",{name:"Confirm",exact:true}).click();await expect(dialog).toHaveCount(0);expect(writes[1].method).toBe("DELETE");
 await expect(page.getByRole("cell",{name:"Assistant A",exact:true})).toHaveCount(0);
});
test("admission assistant fees display defaults, edits and exact combined total",async({page})=>{
 await install(page);await page.goto("/inpatient/new");
 await page.getByLabel("Assistant 1st",{exact:true}).selectOption(a);await page.getByLabel("Assistant 2nd",{exact:true}).selectOption(b);
 await expect(page.getByLabel("Assistant 1 charge (BDT)",{exact:true})).toHaveValue("100.10");
 await expect(page.getByText("BDT 150.30",{exact:true})).toBeVisible();
 await page.getByLabel("Assistant 1 charge (BDT)",{exact:true}).fill("75.15");await expect(page.getByText("BDT 125.35",{exact:true})).toBeVisible();
 await page.getByLabel("Assistant 2nd",{exact:true}).selectOption("");await expect(page.getByText("BDT 75.15",{exact:true})).toBeVisible();
});

test("admission edit page updates patient information and manages more than three assistants without fee inputs",async({page})=>{
 await install(page);const extra=Array.from({length:6},(_,i)=>({id:`00000000-0000-4000-8000-${String(i+1).padStart(12,"0")}`,userId:a,name:`Assistant ${i+1}`,loginId:`S${i+1}`,charge:"10.00",revision:1}));
 const id="77777777-7777-4777-8777-777777777777",writes=[];
 await page.route("**/api/v1/auth/**",route=>route.fulfill({contentType:"application/json",body:JSON.stringify({success:true,data:{user:{id:a,tenantId:b,fullName:"Admin"},accessToken:"fixture",permissions:["inpatient.view","inpatient.admit","inpatient.manage","patient.view","patient.update"],roles:["staff"]}})}));
 await page.route("**/api/v1/inpatient/options",route=>route.fulfill({contentType:"application/json",body:JSON.stringify({success:true,data:{assistants:extra,operations:[]}})}));
 await page.route(`**/api/v1/inpatient/admissions/${id}`,route=>{
  if(route.request().method()==="PATCH"){writes.push(route.request().postDataJSON());return route.fulfill({contentType:"application/json",body:JSON.stringify({success:true,data:{revision:2}})});}
  return route.fulfill({contentType:"application/json",body:JSON.stringify({success:true,data:{billRevision:1,admission:{revision:1,patientRevision:1,patientId:b,doctorId:a,doctorName:"Dr Test",firstName:"Patient",lastName:"Original",patientName:"Patient Original",mrn:"000123",admissionNumber:"ADM-1",status:"admitted",ageYears:30,sex:"female",phone:"01712345678",address:"Original address",contactName:"Contact",fatherName:"Father",motherName:"Mother",occupation:"Teacher",reason:"Observation",bedId:null,operationId:null},assistants:extra.slice(0,3).map((r,i)=>({...r,assistantId:r.id,position:i+1}))}})});
 });
 await page.goto(`/inpatient/admissions/${id}/edit`);
 await expect(page.getByRole("heading",{name:"Edit admission",exact:true})).toBeVisible();await expect(page.getByLabel("First name",{exact:true})).toHaveValue("Patient");
 await expect(page.getByLabel("Parents name",{exact:true})).toHaveCount(0);await expect(page.getByText("Total assistant charges (added to bill)",{exact:true})).toHaveCount(0);await expect(page.locator('input[type="number"]')).toHaveCount(1);
 await page.getByLabel("First name",{exact:true}).fill("Updated");await page.getByLabel("Address",{exact:true}).fill("Updated address");
 await page.getByRole("button",{name:"Add assistant",exact:true}).click();await page.getByLabel("Assistant 4",{exact:true}).selectOption(extra[3].id);
 await page.getByRole("button",{name:"Add assistant",exact:true}).click();await page.getByLabel("Assistant 5",{exact:true}).selectOption(extra[4].id);
 await page.getByLabel("Assistant 3rd",{exact:true}).locator("..").getByRole("button",{name:"Remove",exact:true}).click();
 await page.getByRole("button",{name:"Save changes",exact:true}).click();await expect(page).toHaveURL(/\/inpatient$/);
 expect(writes[0].patient.firstName).toBe("Updated");expect(writes[0].patient.address).toBe("Updated address");expect(writes[0].assistants).toHaveLength(4);for(const row of writes[0].assistants)expect(row).not.toHaveProperty("charge");expect(writes[0].patient).not.toHaveProperty("parentsName");
});
