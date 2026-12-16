export function createRequestKey(){
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,character=>{
    const value=Math.random()*16|0;
    return (character==="x"?value:(value&3|8)).toString(16);
  });
}
