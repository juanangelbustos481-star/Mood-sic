/* Mood-sic · Planes y suscripciones conectados a Stripe Checkout */
(() => {
  const plans = [
    { id:'free', name:'Gratis', price:'$0', note:'Tu plan actual', features:['Acceso a playlists básicas','Anuncios ocasionales'], current:true },
    { id:'premium', name:'Premium', price:'$79', note:'MXN / mes · Más popular', features:['Sin anuncios','Playlists exclusivas','Modo offline','Saltos ilimitados'], popular:true },
    { id:'family', name:'Familiar', price:'$129', note:'MXN / mes', features:['Hasta 6 cuentas','Descuentos especiales','Todo lo de Premium'] }
  ];
  function mount() {
    if (document.getElementById('moodsic-plans')) return;
    const section=document.createElement('section');
    section.className='panel';
    section.id='moodsic-plans';
    section.style.marginTop='18px';
    const heading=document.createElement('div');
    heading.className='panel-head';
    const h=document.createElement('div');
    const title=document.createElement('h3'); title.textContent='Elige tu plan';
    const sub=document.createElement('small'); sub.className='muted'; sub.textContent='Escucha a tu manera con Mood-sic';
    h.append(title,sub); heading.append(h,document.createTextNode('💎'));
    const grid=document.createElement('div');
    grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px';
    for(const plan of plans){
      const card=document.createElement('article');
      card.style.cssText='position:relative;border:1px solid #e5edf8;border-radius:18px;padding:17px;background:'+(plan.popular?'#f1f7ff':'#fff');
      if(plan.popular) card.style.borderColor='#8bb9ed';
      const name=document.createElement('h3');name.textContent=plan.name;name.style.margin='0 0 5px';
      const price=document.createElement('div');price.style.cssText='font-size:27px;font-weight:800;color:#20314d';price.textContent=plan.price;
      const note=document.createElement('small');note.className='muted';note.textContent=plan.note;
      const list=document.createElement('ul');list.style.cssText='padding-left:19px;min-height:112px;line-height:1.9';
      for(const feature of plan.features){const li=document.createElement('li');li.textContent=feature;list.append(li)}
      const button=document.createElement('button');button.style.cssText='width:100%;font-weight:700;background:'+(plan.current?'#eaf3ff':plan.popular?'#78aeea':'#edf2f8');
      button.textContent=plan.current?'Plan gratuito':'Suscribirse';
      button.dataset.plan=plan.id;
      if(plan.current)button.disabled=true;
      else button.addEventListener('click',async()=>{if(!window.MoodSicBilling){alert('El sistema de pagos todavía está iniciando. Vuelve a intentarlo.');return;}if(window.__moodsicSubscription&&['active','trialing','past_due','unpaid'].includes(window.__moodsicSubscription.status)){await window.MoodSicBilling.manage();return;}await window.MoodSicBilling.subscribe(plan.id);});
      card.append(name,price,note,list,button);grid.append(card);
    }
    const subscriptionStatus=document.createElement('p');subscriptionStatus.id='ms-subscription-status';subscriptionStatus.className='muted';subscriptionStatus.style.cssText='font-size:13px;margin:14px 0 8px';subscriptionStatus.textContent='Inicia sesión para consultar o contratar una suscripción.';
    const manage=document.createElement('button');manage.id='ms-manage-subscription';manage.type='button';manage.hidden=true;manage.textContent='Administrar o cancelar suscripción';manage.addEventListener('click',()=>window.MoodSicBilling?.manage());
    const foot=document.createElement('p');foot.className='muted';foot.style.cssText='font-size:12px;margin:14px 0 0';foot.textContent='Los pagos se procesan en Stripe. La suscripción se activa únicamente cuando Stripe confirma el pago mediante una notificación segura al servidor.';
    section.append(heading,grid,subscriptionStatus,manage,foot);
    function updateSubscription(subscription){
      const status=document.getElementById('ms-subscription-status');
      const manageButton=document.getElementById('ms-manage-subscription');
      window.__moodsicSubscription=subscription||null;
      const active=subscription&&['active','trialing'].includes(subscription.status);
      status.textContent=active?'Tu plan: '+(subscription.plan_id==='family'?'Familiar':'Premium')+' · Estado: '+subscription.status+(subscription.cancel_at_period_end?' · Se cancelará al terminar el periodo':''):'No tienes una suscripción activa. Puedes elegir Premium o Familiar.';
      manageButton.hidden=!subscription?.stripe_customer_id;
      grid.querySelectorAll('[data-plan]').forEach(button=>{
        const isCurrent=active&&button.dataset.plan===subscription.plan_id;
        button.textContent=isCurrent?'Tu plan actual':active?'Administrar suscripción':'Suscribirse';
        button.disabled=button.dataset.plan==='free';
      });
    }
    window.addEventListener('moodsic-subscription-updated',event=>updateSubscription(event.detail?.subscription));
    window.addEventListener('moodsic-auth-state',event=>{
      if(event.detail?.signedIn){subscriptionStatus.textContent='Consultando tu suscripción…';window.MoodSicBilling?.refresh();}
      else{updateSubscription(null);subscriptionStatus.textContent='Inicia sesión para consultar o contratar una suscripción.';}
    });
    window.addEventListener('moodsic-billing-ready',()=>window.MoodSicBilling?.refresh());
    const app=document.querySelector('main.app');
    if(app) app.insertBefore(section,app.querySelector('.layout'));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
