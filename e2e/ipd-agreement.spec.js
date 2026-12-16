const {test,expect}=require("@playwright/test");
const id="11111111-1111-4111-8111-111111111111";
async function install(page,{approved=true,enabled=false}={}){
 const writes=[],start=new Date(Date.now()-4.5*86400000).toISOString();
 const active={enabled:true,amount:"20000.00",includedDays:3,coveredCharges:"24500.00",separateCharges:"8200.00",packageDiscount:"4500.00",regularDiscount:"0.00",dischargeDiscount:"0.00",note:"Three-day agreement"};
 const data={admission:{id,admissionNumber:"ADM-AGREEMENT",patientName:"Package Patient",mrn:"000123",doctorName:"Dr Test",hospitalName:"Test Hospital",status:"admitted",admittedAt:start},account:{revision:4,closedAt:null,finalizedAt:null},agreement:enabled?active:{enabled:false},summary:{gross:"32700.00",discount:enabled?"4500.00":"0.00",net:enabled?"28200.00":"32700.00",paid:"0.00",due:enabled?"28200.00":"32700.00",advance:"0.00",credit:"0.00"},entries:[],charges:[{id:crypto.randomUUID(),name:"General bed",category:"bed",unitPrice:"1000.00",units:1,days:5,times:1,mode:"manual",unitLabel:"bed",startAt:start,endAt:null,outsidePackage:false,amount:"5000.00"},{id:crypto.randomUUID(),name:"Medicine",category:"medicine",unitPrice:"1000.00",units:1,days:1,times:1,mode:"manual",unitLabel:"unit",startAt:start,endAt:null,outsidePackage:false,amount:"1000.00"}]};
 await page.route("**/api/v1/**",async route=>{
  const req=route.request(),path=new URL(req.url()).pathname.replace(/^.*\/api\/v1/,""),send=value=>route.fulfill({contentType:"application/json",body:JSON.stringify({success:true,data:value})});
  if(path.startsWith("/auth/"))return send({user:{id,tenantId:id,fullName:"Approver"},accessToken:"fixture",roles:["staff"],permissions:["billing.view","billing.create","inpatient.view",...(approved?["billing.approve"]:[])]});
  if(path==="/branding/appearance")return send({displayName:"Test Hospital"});
  if(path==="/billing/ipd/charges")return send([]);
  if(path===`/billing/ipd/${id}`){
   if(req.method()==="POST"){
    const body=req.postDataJSON();writes.push(body);data.account.revision++;
    if(body.action==="agreement"){
     data.agreement=body.amount===null?{enabled:false}:{...active,amount:body.amount,includedDays:body.includedDays,note:body.description};
     Object.assign(data.summary,{discount:body.amount===null?"0.00":"4500.00",net:body.amount===null?"32700.00":"28200.00",due:body.amount===null?"32700.00":"28200.00"});
    }
    return send({revision:data.account.revision});
   }
   return send(data);
  }
  if(path==="/billing/ipd")return send({items:[],total:0,page:1,pageSize:20});
  return send(null);
 });return {writes,data};
}
test("contract amount can be saved, reviewed, printed and removed",async({page})=>{
 const {writes}=await install(page);await page.goto(`/billing/ipd?admission=${id}`);
 await page.getByRole("button",{name:"Set contract amount",exact:true}).click();let dialog=page.getByRole("dialog");
 await dialog.getByLabel("Contract amount (BDT)",{exact:true}).fill("20000");await dialog.getByLabel("Included stay days",{exact:true}).fill("3");await dialog.getByLabel("Contract note (optional)",{exact:true}).fill("Three-day agreement");await dialog.getByRole("button",{name:"Save contract amount",exact:true}).click();await expect(dialog).toHaveCount(0);
 const plan=page.getByRole("region",{name:"Contract amount",exact:true});await expect(plan.getByText("BDT 20,000.00",{exact:true})).toBeVisible();await expect(plan.getByText("BDT 8,200.00",{exact:true})).toBeVisible();await expect(plan.getByText("BDT 4,500.00",{exact:true})).toBeVisible();await expect(plan.getByText("BDT 28,200.00",{exact:true})).toBeVisible();
 expect(writes[0]).toMatchObject({action:"agreement",amount:"20000",includedDays:3,expectedRevision:4,description:"Three-day agreement"});
 await page.screenshot({path:"test-results/ipd-agreement-preview.png",fullPage:true});
 await page.getByRole("button",{name:"Print bill",exact:true}).click();dialog=page.getByRole("dialog");await expect(dialog.getByText("Package amount:",{exact:false})).toContainText("20,000.00");await expect(dialog.getByText("Actual covered charges:",{exact:false})).toContainText("8,200.00");await dialog.getByRole("button",{name:"Close",exact:true}).last().click();
 await plan.getByRole("button",{name:"Edit contract amount",exact:true}).click();dialog=page.getByRole("dialog");await dialog.getByLabel("Use contract amount for this bill",{exact:true}).uncheck();await dialog.getByRole("button",{name:"Remove contract amount",exact:true}).click();await expect(dialog).toHaveCount(0);expect(writes[1].amount).toBeNull();expect(writes[1].includedDays).toBeNull();await expect(plan.getByText("No contract amount set. Standard service charges apply.",{exact:true})).toBeVisible();
});
test("only approvers can manage contract amounts",async({page})=>{
 await install(page,{approved:false,enabled:true});await page.goto(`/billing/ipd?admission=${id}`);await expect(page.getByRole("region",{name:"Contract amount",exact:true})).toBeVisible();await expect(page.getByRole("button",{name:"Edit contract amount",exact:true})).toHaveCount(0);
});
test("patient charge editor protects mandatory extras and supports other separate charges",async({page})=>{
 const {writes}=await install(page);await page.goto(`/billing/ipd/charges/edit?admission=${id}`);
 const bed=page.getByRole("region",{name:"Charge 1",exact:true}),medicine=page.getByRole("region",{name:"Charge 2",exact:true});
 await bed.getByRole("checkbox",{name:/^Charge separately/}).check();await expect(medicine.getByRole("checkbox",{name:/^Charge separately/})).toBeChecked();await expect(medicine.getByRole("checkbox",{name:/^Charge separately/})).toBeDisabled();
 await page.getByRole("button",{name:"Save patient charges",exact:true}).click();await expect(page).toHaveURL(/\/billing\/ipd\?admission=/);expect(writes[0].items[0].outsidePackage).toBe(true);
});
