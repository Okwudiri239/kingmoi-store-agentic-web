import { App } from "../script.js";
// Shares only the public demo catalogue with other agent sites. No cart, orders or visitor data.
class BridgeActions{
  static registerActions(actions){
    actions.register({name:"get_store_state",effect:"read",availability:"bridge",callerOrigins:["*"],
      description:"Read the public demo stores, catalogue with ids and prices, and delivery options. Changes nothing. Call before answering about products, prices or delivery.",
      inputSchema:{type:"object",properties:{},additionalProperties:false},
      execute:()=>App.page.publicState()});
  }
}
export const registerActions=BridgeActions.registerActions;
