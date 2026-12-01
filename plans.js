/* Mood-sic · Planes y suscripciones (interfaz inicial; pagos aún no conectados) */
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
      button.textContent=plan.current?'Plan actual':'Suscribirse';
      if(!plan.current) button.addEventListener('click',()=>{const msg=plan.id==='premium'?'Premium ($79 MXN/mes)':'Familiar ($129 MXN/mes)';window.alert('Has elegido '+msg+'. La contratación todavía no está disponible: estamos preparando el sistema seguro de pagos y suscripciones. No se realizará ningún cobro.');});
      else button.disabled=true;
      card.append(name,price,note,list,button);grid.append(card);
    }
    const foot=document.createElement('p');foot.className='muted';foot.style.cssText='font-size:12px;margin:14px 0 0';foot.textContent='Los precios son los indicados para México. Las suscripciones y cobros todavía no están activados; se habilitarán al integrar un proveedor de pagos y las licencias musicales correspondientes.';
    section.append(heading,grid,foot);
    const app=document.querySelector('main.app');
    if(app) app.insertBefore(section,app.querySelector('.layout'));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
