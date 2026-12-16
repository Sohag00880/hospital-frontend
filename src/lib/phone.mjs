export const BANGLADESH_MOBILE_ERROR="Enter a valid Bangladeshi mobile number, e.g. 01712345678 or +8801712345678";

export function normalizeBangladeshMobile(value){
 if(typeof value!=="string"||value.trim().length>30)return null;
 const digits=value.trim().replace(/[\u09e6-\u09ef]/g,char=>String(char.charCodeAt(0)-0x09e6));
 if(!/^[+0-9\s()-]+$/.test(digits))return null;
 const compact=digits.replace(/[\s()-]/g,"");
 return /^(?:\+?88|0088)?01[3-9][0-9]{8}$/.test(compact)?compact.slice(-11):null;
}
