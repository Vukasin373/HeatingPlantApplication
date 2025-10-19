import { makeAutoObservable, runInAction } from "mobx";
import { PaginatedResult, Pagination, PagingParams } from "../domain/pagination";
import { Ticket, TicketPriority, TicketStatus } from "../domain/ticket";
import agent from "../api/agent";
import { toast } from "react-toastify";

type Scope = "all" | "mine" | "assigned";

export default class TicketStore {
  tickets: Ticket[] = [];
  pagination: Pagination | null = null;
  pagingParams = new PagingParams();
  loading = false;

  scope: Scope = "mine";
  ownerUsername: string | null = null;
  assigneeUsername: string | null = null;
  status?: TicketStatus;
  priority?: TicketPriority;

  technicians: Array<{ userName: string; email: string; image?: string }> = [];
  ticketOwnerUsers: Array<{ userName: string; email: string; image?: string }> = [];


  constructor() {
    makeAutoObservable(this);
  }

  get axiosParams() {
    const params = new URLSearchParams();
    params.append("pageNumber", this.pagingParams.pageNumber.toString());
    params.append("pageSize", this.pagingParams.pageSize.toString());
    params.append("scope", this.scope);
    if (this.ownerUsername) params.append("owner", this.ownerUsername);
    if (this.assigneeUsername) params.append("assignee", this.assigneeUsername);
    if (this.status) params.append("status", this.status);
    if (this.priority) params.append("priority", this.priority);
    return params;
  }

  setRoleFilter = (role?: string, username?: string) => {
    if (role === "Administrator") {
      this.scope = "all"; this.ownerUsername = null; this.assigneeUsername = null;
    } else if (role === "Technician") {
      this.scope = "assigned"; this.assigneeUsername = username ?? null; this.ownerUsername = null;
    } else {
      this.scope = "mine"; this.ownerUsername = username ?? null; this.assigneeUsername = null;
    }
  };

  setPagingParams = (p: PagingParams) => (this.pagingParams = p);
  setStatus = (s?: TicketStatus) => (this.status = s);
  setPriority = (p?: TicketPriority) => (this.priority = p);
  setAssigneeFilter = (u?: string | null) => (this.assigneeUsername = u ?? null);
  setOwnerFilter = (u?: string | null) => (this.ownerUsername = u ?? null);

  reset = () => {
    this.tickets = [];
    this.pagination = null;
    this.pagingParams = new PagingParams();
  };

  loadTechnicians = async () => {
    const res = await agent.Users.technicians();
    runInAction(() => (this.technicians = res));
  };

  loadTicketOwnerUsers = async () => {
    const res = await agent.Users.ticketOwnerUsers();
    runInAction(() => (this.ticketOwnerUsers = res));
  };

  loadTickets = async () => {
    this.loading = true;
    try {
      const result: PaginatedResult<Ticket[]> = await agent.Tickets.list(this.axiosParams);
      runInAction(() => {
        this.tickets = result.data.map((t) => new Ticket(t));
        this.pagination = result.pagination;
      });
    } finally {
      runInAction(() => (this.loading = false));
    }
  };

  createTicket = async (values: {
  subject: string;
  description: string;
  address: string;
  phone: string;
  priority: TicketPriority;
  image?: File;
}) => {
  this.loading = true;
  try {
    const fd = new FormData();
    fd.append("Subject", values.subject);
    fd.append("Description", values.description);
    fd.append("Address", values.address);
    fd.append("Phone", values.phone);
    fd.append("Priority", values.priority as any);
    if (values.image) fd.append("Photo", values.image);

    await agent.Tickets.create(fd);
    await this.loadTickets();
    toast.success("Tiket je uspešno kreiran.");
  } catch (e: any) {
    console.error(e);
    toast.error("Došlo je do greške pri kreiranju tiketa. Pokušajte ponovo.");
  } finally {
    runInAction(() => (this.loading = false));
  }
};

assign = async (ticketId: string, assigneeUsername: string) => {
  this.loading = true;
  try {
    await agent.Tickets.assign(ticketId, assigneeUsername);
    await this.loadTickets();
    toast.success("Tiket je uspešno dodeljen tehničaru.");
  } catch (e: any) {
    console.error(e);
    toast.error("Nije moguće dodeliti tiket. Pokušajte ponovo.");
  } finally {
    runInAction(() => (this.loading = false));
  }
};

updateStatus = async (id: string, status: TicketStatus) => {
  this.loading = true;
  try {
    await agent.Tickets.updateStatus(id, status);
    await this.loadTickets();
    toast.success("Status je uspešno izmenjen.");
  } catch (e: any) {
    console.error(e);
    toast.error("Došlo je do greške pri izmeni statusa. Pokušajte ponovo.");
  } finally {
    runInAction(() => (this.loading = false));
  }
};

  updatePriority = async (id: string, priority: TicketPriority) => {
    await agent.Tickets.updatePriority(id, priority);
    await this.loadTickets();
  };
}
