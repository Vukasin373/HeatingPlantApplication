export type TicketPriority = "Low" | "Medium" | "High" | "Critical";
export type TicketStatus = "Open" | "InProgress" | "Resolved" | "Closed";

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  address: string;
  phone?: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: Date;
  ownerUsername: string;
  assigneeUsername?: string | null;
  imageUrl?: string | null;
}

export class Ticket implements Ticket {
  constructor(ticket: Ticket) {
    Object.assign(this, ticket);
  }
}

export class TicketForm {
  id?: string = undefined;
  subject: string = "";
  description: string = "";
  address: string = "";
  phone?: string = "";
  priority: TicketPriority = "Low";
}
