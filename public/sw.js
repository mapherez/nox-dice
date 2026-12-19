// Retire the previous Unreal loader on the same origin.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>{
  const scope=new URL(self.registration.scope).pathname;
  event.waitUntil(Promise.all([caches.delete('ue-data-v2:'+scope),self.registration.unregister()]));
});
