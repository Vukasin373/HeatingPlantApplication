import { createContext, useContext } from "react";
import AccountStore from "./accountStore";
import CommonStore from "./commonStore";
import ModalStore from "./modalStore";
import TicketStore from "./ticketStore";
import ChatStore from "./chatStore";

const commonStore = new CommonStore();
const accountStore = new AccountStore();
const ticketStore = new TicketStore();
const modalStore = new ModalStore();
const chatStore = new ChatStore(commonStore, accountStore);

interface Store {
  ticketStore: TicketStore;
  commonStore: CommonStore;
  accountStore: AccountStore;
  modalStore: ModalStore;
  chatStore: ChatStore;
}

export const store: Store = {
  ticketStore,
  commonStore,
  accountStore,
  modalStore,
  chatStore,
};

export const StoreContext = createContext(store);
export function useStore() {
  return useContext(StoreContext);
}
