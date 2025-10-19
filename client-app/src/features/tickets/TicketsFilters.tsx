import React from "react";
import { observer } from "mobx-react-lite";
import { Dropdown, DropdownProps, Form, Icon, Input, Segment } from "semantic-ui-react";
import { useStore } from "../../app/stores/store";
import { TicketPriority, TicketStatus } from "../../app/domain/ticket";

const statusOptions = [
  { key: "any", value: "", text: "Bilo koji status" },
  { key: "open", value: "Open", text: "Otvoreno" },
  { key: "inprog", value: "InProgress", text: "Dodeljeno" },
  { key: "resolved", value: "Resolved", text: "Rešeno" },
  { key: "closed", value: "Closed", text: "Zatvoreno" },
];

const priorityOptions = [
  { key: "any", value: "", text: "Bilo koji prioritet" },
  { key: "low", value: "Low", text: "Nizak" },
  { key: "med", value: "Medium", text: "Srednji" },
  { key: "high", value: "High", text: "Visok" },
  { key: "crt", value: "Critical", text: "Kritično" },
];

export default observer(function TicketsFilters() {
  const { ticketStore } = useStore();
  const { technicians, scope, ticketOwnerUsers } = ticketStore;
  const canChooseAssignee = scope === "all";

  const techOptions = [
    { key: "none", value: "", text: "Svi tehničari" },
    ...technicians.map((t) => ({
      key: t.userName,
      value: t.userName,
      text: t.userName,
    })),
  ];

    const ticketOwnerUsersOptions = [
    { key: "none", value: "", text: "Svi korisnici" },
    ...ticketOwnerUsers.map((t) => ({
      key: t.userName,
      value: t.userName,
      text: t.userName,
    })),
  ];

  const onStatus = (_: any, data: DropdownProps) =>
    ticketStore.setStatus((data.value as string || undefined) as TicketStatus | undefined);
  const onPriority = (_: any, data: DropdownProps) =>
    ticketStore.setPriority((data.value as string || undefined) as TicketPriority | undefined);
  const onAssignee = (_: any, data: DropdownProps) =>
    ticketStore.setAssigneeFilter((data.value as string) || null);
  const onOwner = (_: any, data: any) =>
    ticketStore.setOwnerFilter((data.value as string) || null);
  const apply = () => ticketStore.loadTickets();

  const labelStyle = { color: "white", fontWeight: 500 };

  return (
    <Segment
      secondary
      className="filters-form"
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <Form>
        <Form.Group widths="equal">
          <Form.Field>
            <label style={labelStyle}>Status</label>
            <Dropdown
              fluid
              selection
              options={statusOptions}
              onChange={onStatus}
              placeholder="Status"
            />
          </Form.Field>
          <Form.Field disabled={!canChooseAssignee}>
            <label style={labelStyle}>Dodeljeno</label>
            <Dropdown
              fluid
              selection
              options={techOptions}
              onChange={onAssignee}
              placeholder="Tehničar"
            />
          </Form.Field>
          <Form.Field>
            <label style={labelStyle}>Kreirao</label>
            <Dropdown
              fluid
              selection
              options={ticketOwnerUsersOptions}
              onChange={onOwner}
              placeholder="Korisnik"
            />
          </Form.Field>
        </Form.Group>
        <Form.Button icon labelPosition="left" onClick={apply}>
          <Icon name="filter" /> Primeni filtere
        </Form.Button>
      </Form>
    </Segment>
  );
});
