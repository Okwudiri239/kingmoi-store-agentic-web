// KingMoi Store — an open agentic website demo.
// One page object owns the data and operations; buttons and agents call the same methods.
export class App {
  static STORES = {
    cake: { id:"cake", name:"Golden Crumb Cakes", tagline:"Celebration cakes, ordered in chat", image:"img/cake.webp", accent:"#c99700",
      delivery:[{id:"pickup",label:"Pickup",fee:0,eta:"Ready in 4 hours"},{id:"city",label:"City delivery",fee:2500,eta:"Same day, 2–5 hours"}],
      products:[
        {id:"cake-velvet",name:"Velvet Crown Cake",price:45000,unit:"6-inch",desc:"Red velvet, cream-cheese frosting, gold crown finish",tags:["bestseller","birthday"]},
        {id:"cake-choc",name:"Midnight Chocolate Cake",price:38000,unit:"6-inch",desc:"Dark chocolate layers, ganache drip",tags:["chocolate"]},
        {id:"cake-vanilla",name:"Vanilla Cloud Cake",price:32000,unit:"6-inch",desc:"Vanilla sponge, whipped buttercream, berries",tags:["light"]},
        {id:"cake-box",name:"Cupcake Celebration Box",price:18000,unit:"box of 12",desc:"Mixed cupcakes for parties and gifts",tags:["party"]}]},
    perfume: { id:"perfume", name:"Noir Essence Perfumes", tagline:"Fragrance advice that ends in an order", image:"img/perfume.webp", accent:"#7c4dff",
      delivery:[{id:"pickup",label:"Pickup",fee:0,eta:"Ready in 1 hour"},{id:"city",label:"City delivery",fee:2000,eta:"Same day, 2–4 hours"}],
      products:[
        {id:"perf-oud",name:"Royal Oud Intense",price:65000,unit:"100ml",desc:"Oud, amber and spice. Long-lasting evening scent",tags:["oud","evening"]},
        {id:"perf-citrus",name:"Citrus Dawn",price:42000,unit:"100ml",desc:"Bergamot, neroli and musk. Fresh daytime scent",tags:["fresh","daytime"]},
        {id:"perf-rose",name:"Velvet Rose",price:48000,unit:"100ml",desc:"Rose, peony and vanilla",tags:["floral"]},
        {id:"perf-mini",name:"Discovery Mini Set",price:15000,unit:"5 × 10ml",desc:"Five mini sprays to find your signature",tags:["gift","trial"]}]},
    boutique: { id:"boutique", name:"KingMoi Boutique", tagline:"Premium vintage shirts, sold by an agent network", image:"img/boutique.webp", accent:"#0f766e",
      delivery:[{id:"pickup",label:"Pickup",fee:0,eta:"Ready in 2 hours"},{id:"city",label:"City delivery",fee:2000,eta:"Same day, 2–5 hours"}],
      products:[
        {id:"shirt-ankara",name:"Ankara Patchwork Shirt",price:15000,unit:"2XL–4XL",desc:"Bold patchwork vintage shirt",tags:["bestseller"]},
        {id:"shirt-greek",name:"Gold Greek Key Shirt",price:15000,unit:"2XL–4XL",desc:"Gold Greek-key and leopard vintage shirt",tags:["gold"]},
        {id:"shirt-abstract",name:"White & Green Abstract Shirt",price:15000,unit:"2XL–4XL",desc:"Clean abstract vintage shirt",tags:["fresh"]},
        {id:"shirt-turquoise",name:"Turquoise Floral Shirt",price:15000,unit:"2XL–4XL",desc:"Turquoise floral vintage shirt",tags:["floral"]}]}
  };
  static page = null;
  static {
    App.page = new App();
  }
  constructor(){ this.storeId="cake"; this.cart={}; this.orders=[]; this.version=0; this.seq=1000; this.discount=null; this.timeline=[]; }
  store(){ return App.STORES[this.storeId]; }
  catalogIds(){ return Object.values(App.STORES).flatMap(s=>s.products.map(p=>p.id)); }
  money(n){ return "₦"+Number(n).toLocaleString("en-NG"); }
  cartLines(){ const s=this.store(); return Object.entries(this.cart).map(([id,qty])=>{const p=s.products.find(x=>x.id===id); return p?{id,name:p.name,quantity:qty,unitPrice:p.price,lineTotal:p.price*qty}:null;}).filter(Boolean); }
  subtotal(){ return this.cartLines().reduce((a,l)=>a+l.lineTotal,0); }
  log(step,detail){ this.timeline.push({at:new Date().toISOString(),step,detail}); }
  negotiate(){
    const sub=this.subtotal(), lines=this.cartLines(), qty=lines.reduce((a,l)=>a+l.quantity,0);
    let pct=0, reason="Add items to unlock a bundle offer.";
    if(sub>=100000){pct=12;reason="Premium bundle: cart is at least ₦100,000.";}
    else if(sub>=60000){pct=8;reason="Bundle offer: cart is at least ₦60,000.";}
    else if(qty>=3){pct=5;reason="Bundle offer: 3 or more items in cart.";}
    const saving=Math.round(sub*pct/100);
    return {ok:true,eligible:pct>0,percent:pct,saving,savingFormatted:this.money(saving),subtotal:this.money(sub),reason,
      rule:"Published demo rule: 5% for 3+ items, 8% from ₦60,000, 12% from ₦100,000. The negotiation agent cannot invent a bigger discount."};
  }
  applyDiscount(){
    const n=this.negotiate(); if(!n.eligible) return {ok:false,reason:n.reason+" "+n.rule};
    this.discount={percent:n.percent,saving:n.saving}; this.version++; this.log("Negotiation accepted",`${n.percent}% bundle saving ${n.savingFormatted}`); this.render();
    return {...this.getState(),negotiation:n};
  }
  trustPolicy(){ return {ok:true,visitorKey:"Your LLM key stays in your browser and goes only to the provider you choose.",
    permissions:[{action:"Read catalogue/cart",effect:"read",confirmation:"Runs at once"},{action:"Add to cart / switch store / apply bundle discount",effect:"write",confirmation:"Runs at once, undoable on page"},{action:"Place demo order",effect:"irreversible",confirmation:"Browser asks you to confirm first"}],
    sharedWithOtherAgentSites:"Only the public demo catalogue and delivery options. No cart, orders, name, address or key.",
    privateContext:"Deny-by-default across agent-site boundaries. No sly_data fields are shared."}; }
  getState(){
    const s=this.store();
    return { ok:true, demo:true, note:"Demo storefront. No real payment, order or delivery happens.",
      store:{id:s.id,name:s.name,tagline:s.tagline}, stores:Object.values(App.STORES).map(x=>({id:x.id,name:x.name,tagline:x.tagline})),
      catalogue:s.products, deliveryOptions:s.delivery, cart:this.cartLines(), subtotal:this.subtotal(), subtotalFormatted:this.money(this.subtotal()),
      version:this.version, discount:this.discount, negotiation:this.negotiate(), trust:this.trustPolicy(), timeline:this.timeline, latestOrder:this.orders[this.orders.length-1]||null,
      cannotDo:["take real payment","send email or SMS","track a real delivery","apply discount codes","change an order after it is placed"] };
  }
  publicState(){ const s=this.getState(); return {demo:true,store:s.store,stores:s.stores,catalogue:s.catalogue,deliveryOptions:s.deliveryOptions,note:s.note}; }
  switchStore(storeId){
    if(!App.STORES[storeId]) return {ok:false,reason:"Unknown store. Choose cake, perfume or boutique."};
    this.storeId=storeId; this.cart={}; this.version++; this.render(); return this.getState();
  }
  addItem(id,quantity=1){
    const p=this.store().products.find(x=>x.id===id);
    if(!p) return {ok:false,reason:"That item is not in the current store catalogue. Read the store state first."};
    if(!Number.isInteger(quantity)||quantity<1||quantity>20) return {ok:false,reason:"Quantity must be 1 to 20."};
    this.cart[id]=(this.cart[id]||0)+quantity; this.version++; this.render(); return this.getState();
  }
  setQuantities(items){
    if(!Array.isArray(items)||!items.length) return {ok:false,reason:"Give at least one item quantity."};
    for(const it of items){ if(!this.store().products.some(p=>p.id===it.id)) return {ok:false,reason:`${it.id} is not in this store.`};
      if(!Number.isInteger(it.quantity)||it.quantity<0||it.quantity>20) return {ok:false,reason:"Quantities must be 0 to 20."}; }
    for(const it of items){ if(it.quantity===0) delete this.cart[it.id]; else this.cart[it.id]=it.quantity; }
    this.version++; this.render(); return this.getState();
  }
  checkOrder(args={}){
    const lines=this.cartLines();
    if(!lines.length) return {ok:false,reason:"The cart is empty. Add an item first."};
    if(args.expectedVersion!==undefined && args.expectedVersion!==this.version) return {ok:false,reason:"The cart changed since it was read. Read the store state again."};
    if(!args.customerName || String(args.customerName).trim().length<2) return {ok:false,reason:"Ask for the customer's name."};
    const opt=this.store().delivery.find(d=>d.id===(args.deliveryId||"pickup"));
    if(!opt) return {ok:false,reason:"Choose pickup or city delivery."};
    if(opt.id==="city" && (!args.address || String(args.address).trim().length<8)) return {ok:false,reason:"City delivery needs a delivery address."};
    const saving=this.discount?Math.round(this.subtotal()*this.discount.percent/100):0; const total=this.subtotal()-saving+opt.fee;
    return {ok:true,discount:saving?`-${this.money(saving)} (${this.discount.percent}% bundle)`:"None",items:lines.map(l=>`${l.quantity} × ${l.name}`).join(", "),subtotal:this.money(this.subtotal()),delivery:`${opt.label} — ${this.money(opt.fee)} (${opt.eta})`,total:this.money(total),totalValue:total,fee:opt.fee,opt};
  }
  placeOrder(args={}){
    const check=this.checkOrder(args); if(!check.ok) return check;
    const order={id:"KM-"+(++this.seq),store:this.store().name,customerName:String(args.customerName).trim(),items:this.cartLines(),
      delivery:check.delivery,total:check.total,status:"Demo order received — owner notified in the inbox below",placedAt:new Date().toISOString()};
    this.orders.push(order); this.log("Order placed",`${order.id} · ${order.total} · owner inbox updated`); this.cart={}; this.discount=null; this.version++; this.render();
    return {ok:true,order,version:this.version};
  }
  ownerInbox(){ return {ok:true,orders:this.orders,orderCount:this.orders.length,note:"Demo owner inbox on this page only."}; }
  render(){
    if(typeof document==="undefined") return;
    const s=this.store(), $=id=>document.getElementById(id);
    if(!$("store-name")) return;
    $("store-name").textContent=s.name; $("store-tagline").textContent=s.tagline;
    $("hero-img").src=s.image; $("hero-img").alt=s.name;
    document.documentElement.style.setProperty("--accent",s.accent);
    document.querySelectorAll("[data-store]").forEach(b=>b.classList.toggle("active",b.dataset.store===s.id));
    $("products").innerHTML=s.products.map(p=>`<article class="card"><div class="tags">${p.tags.map(t=>`<span>${t}</span>`).join("")}</div><h3>${p.name}</h3><p>${p.desc}</p><div class="row"><strong>${this.money(p.price)}</strong><span>${p.unit}</span></div><button data-add="${p.id}">Add to cart</button></article>`).join("");
    document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>this.addItem(b.dataset.add,1));
    const lines=this.cartLines();
    $("cart").innerHTML=lines.length?lines.map(l=>`<div class="line"><span>${l.quantity} × ${l.name}</span><strong>${this.money(l.lineTotal)}</strong></div>`).join("")+`<div class="line total"><span>Subtotal</span><strong>${this.money(this.subtotal())}</strong></div>`:"<p class='muted'>Cart is empty. Add an item, or ask the assistant.</p>";
    $("delivery").innerHTML=s.delivery.map(d=>`<option value="${d.id}">${d.label} — ${this.money(d.fee)} (${d.eta})</option>`).join("");
    const tl=$("timeline"); if(tl) tl.innerHTML=this.timeline.length?this.timeline.slice().reverse().map(t=>`<div class="line"><span>${t.step}</span><span class="muted">${t.detail}</span></div>`).join(""):"<p class='muted'>Negotiations and orders will appear here live.</p>";
    $("inbox").innerHTML=this.orders.length?this.orders.slice().reverse().map(o=>`<div class="order"><strong>${o.id}</strong> · ${o.store}<br>${o.items.map(i=>`${i.quantity} × ${i.name}`).join(", ")}<br>${o.delivery} · <strong>${o.total}</strong><br><span class="muted">${o.status}</span></div>`).join(""):"<p class='muted'>No demo orders yet. Orders placed by chat or form appear here for the owner.</p>";
  }
}
if(typeof document!=="undefined"){
  const boot=()=>{ App.page.render();
    document.querySelectorAll("[data-store]").forEach(b=>b.onclick=()=>App.page.switchStore(b.dataset.store));
    document.getElementById("checkout")?.addEventListener("submit",e=>{e.preventDefault();
      const r=App.page.placeOrder({customerName:document.getElementById("cust-name").value,deliveryId:document.getElementById("delivery").value,address:document.getElementById("address").value,expectedVersion:App.page.version});
      document.getElementById("checkout-msg").textContent=r.ok?`Demo order ${r.order.id} received. Total ${r.order.total}.`:r.reason;});
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
}
