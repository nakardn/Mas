export function createLazyPanel({load,setup=()=>{},show,isActive,onLoading=()=>{},onError=()=>{}}) {
 let ready=null,inFlight=null,revision=0;
 function ensure(){
  if(ready)return Promise.resolve(ready);
  if(!inFlight)inFlight=Promise.resolve().then(load).then(async module=>{await setup(module);ready=module;return module;}).finally(()=>{inFlight=null;});
  return inFlight;
 }
 return {
  async open(argument){
   const request=++revision;
   if(!ready)onLoading(true);
   try{
    const module=await ensure();
    if(request!==revision||!isActive())return false;
    await show(module,argument,()=>request===revision&&isActive());
    if(request!==revision||!isActive())return false;
    onLoading(false);
    return true;
   }catch(error){
    if(request===revision&&isActive())onError(error);
    return false;
   }
  }
 };
}
