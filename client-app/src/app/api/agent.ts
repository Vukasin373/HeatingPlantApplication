import axios, { AxiosError, AxiosResponse } from "axios";
import { toast } from "react-toastify";
import { PaginatedResult } from "../domain/pagination";
import { Ticket, TicketForm, TicketPriority, TicketStatus } from "../domain/ticket";
import { User, UserForm } from "../domain/user";
import { router } from "../router/Router";
import { store } from "../stores/store";
import { ConversationDto, MessageDto } from "../domain/chat";

axios.defaults.baseURL = "http://localhost:5102/api/";

axios.interceptors.request.use((config) => {
  const token = store.commonStore.token;
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axios.interceptors.response.use(
  async (response) => {
    const pagination = response.headers["pagination"];
    if (pagination) {
      response.data = new PaginatedResult(response.data, JSON.parse(pagination));
      return response as AxiosResponse<PaginatedResult<any>>;
    }
    return response;
  },
  (error: AxiosError) => {
    const { data, status, config } = error.response as AxiosResponse<any>;
    if (status === 400) {
      if (config?.method === "get" && data?.errors?.hasOwnProperty("id"))
        router.navigate("/notFound");
      if (data?.errors) {
        const modalStateErrors: string[] = [];
        for (const key in data.errors) if (data.errors[key]) modalStateErrors.push(data.errors[key]);
        throw modalStateErrors.flat();
      }
    } else if (status === 401) toast.error("Unauthorised");
    else if (status === 403) toast.error("Forbidden");
    else if (status === 404) router.navigate("/notFound");
    else if (status === 500) {
      store.commonStore.setServerError(data);
      router.navigate("/serverError");
    }
    return Promise.reject(error);
  }
);

const responseBody = <T>(response: AxiosResponse<T>) => response.data;

const Account = {
  register: (user: UserForm) => requests.post<User>("/account/register/", user),
  login: (user: UserForm) => requests.post<User>("/account/login/", user),
  currentUser: () => requests.get<User>("/account"),
  
};

const requests = {
  get: <T>(url: string, params?: URLSearchParams) => axios.get<T>(url, { params }).then(responseBody),
  post: <T>(url: string, body: {}) => axios.post<T>(url, body).then(responseBody),
  put: <T>(url: string, body: {}) => axios.put<T>(url, body).then(responseBody),
  delete: <T>(url: string) => axios.delete<T>(url).then(responseBody),
  postForm: <T>(url: string, data: FormData) =>
    axios.post<T>(url, data, { headers: { "Content-Type": "multipart/form-data" } }).then(responseBody),
};

const Tickets = {
  list: (params: URLSearchParams) => requests.get<PaginatedResult<Ticket[]>>("ticket", params),
  create: (data: FormData) => requests.postForm<void>("ticket/createTicket", data),
  assign: (ticketId: string, assigneeUsername: string) =>
    requests.post<void>("ticket/assign", { ticketId, assigneeUsername }),
  updateStatus: (id: string, status: TicketStatus) => requests.put<void>(`ticket/${id}/status`, { status }),
  updatePriority: (id: string, priority: TicketPriority) => requests.put<void>(`ticket/${id}/priority`, { priority }),
};

const Users = {
  technicians: () => requests.get<Array<{ userName: string; email: string; image?: string }>>("users/technicians"),
  ticketOwnerUsers: () => requests.get<Array<{ userName: string; email: string; image?: string }>>("users/ticketOwnerUsers"),

};

const Chat = {
  ensure: (otherUsername: string) =>
    requests.post<ConversationDto>("conversations/ensure", { otherUsername }),
  list: () => requests.get<ConversationDto[]>("conversations"),
  messages: (conversationId: string) =>
    requests.get<MessageDto[]>(`conversations/${conversationId}/messages`),
  markSeen: (conversationId: string) =>
    requests.post<void>(`conversations/${conversationId}/seen`, {}),
};

export default { Tickets, Account, Users,  Chat};