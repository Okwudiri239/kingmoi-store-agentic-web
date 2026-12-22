import { App } from "./script.js";
const obj=(properties,required=[])=>({type:"object",properties,required,additionalProperties:false});
class SiteActions{
  static registerActions(actions){
    actions.register({name:"get_store_state",effect:"read",
      description:"Read the current demo store, all store choices, catalogue with ids and prices, delivery options, cart, subtotal, version and latest order. Call before answering about products, prices, delivery or cart, and again in each turn that needs it.",
      inputSchema:obj({}),execute:()=>App.page.getState()});
    actions.register({name:"switch_store",effect:"write",
      description:"Switch the visible demo storefront to cake, perfume or boutique and clear the cart. Call only when the visitor asks for that kind of store.",
      inputSchema:obj({storeId:{type:"string",enum:["cake","perfume","boutique"]}},["storeId"]),
      execute:a=>App.page.switchStore(a.storeId)});
    actions.register({name:"add_to_cart",effect:"write",
      description:"Add a quantity of one catalogue item, by id from website_get_store_state, to the visible cart. Call only when the visitor asks. Does not place an order.",
      inputSchema:obj({id:{type:"string",enum:App.page.catalogIds()},quantity:{type:"integer",minimum:1,maximum:20}},["id","quantity"]),
      execute:a=>App.page.addItem(a.id,a.quantity)});
    actions.register({name:"set_cart_quantities",effect:"write",
      description:"Set exact cart quantities for items in the current store; quantity 0 removes an item. Read state first for ids.",
      inputSchema:obj({items:{type:"array",minItems:1,items:obj({id:{type:"string"},quantity:{type:"integer",minimum:0,maximum:20}},["id","quantity"])}},["items"]),
      execute:a=>App.page.setQuantities(a.items)});
    actions.register({name:"place_demo_order",effect:"irreversible",
      description:"Place the demo order for the current cart. First ask for customer name, pickup or city delivery, and an address for city delivery. In the same turn, first call website_get_store_state and pass its version as expectedVersion. The browser asks the visitor to confirm. No real payment or delivery happens.",
      inputSchema:obj({customerName:{type:"string",minLength:2,maxLength:80},deliveryId:{type:"string",enum:["pickup","city"]},address:{type:"string",maxLength:200},expectedVersion:{type:"integer",minimum:0}},["customerName","deliveryId","expectedVersion"]),
      execute:a=>App.page.placeOrder(a)});
    actions.register({name:"negotiate_bundle",effect:"read",
      description:"Check the published bundle-discount rule against the current cart and return the exact eligible percent and saving. Call when the visitor asks for a discount or best price. Never invent a larger offer.",
      inputSchema:obj({}),execute:()=>App.page.negotiate()});
    actions.register({name:"apply_bundle_discount",effect:"write",
      description:"Apply the eligible published bundle discount from website_negotiate_bundle to the cart. Call only when the visitor accepts the offer.",
      inputSchema:obj({}),execute:()=>App.page.applyDiscount()});
    actions.register({name:"get_trust_policy",effect:"read",
      description:"Read what the assistant may do without asking, what needs confirmation, where the visitor key goes, and what other agent sites can access. Call for trust, privacy or permission questions.",
      inputSchema:obj({}),execute:()=>App.page.trustPolicy()});
    actions.register({name:"get_owner_inbox",effect:"read",
      description:"Read demo orders received on this page, for the store owner view. Call when asked what orders came in.",
      inputSchema:obj({}),execute:()=>App.page.ownerInbox()});
  }
}
export const registerActions=SiteActions.registerActions;
