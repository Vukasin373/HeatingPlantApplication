import React, { useState } from "react";
import {
  Grid,
  Loader,
  Message,
  Pagination,
  Table,
  Button,
  Icon,
  Dropdown,
  DropdownProps,
  Label,
  Modal,
  Popup,
} from "semantic-ui-react";
import { observer } from "mobx-react-lite";
import { useStore } from "../../app/stores/store";
import { PagingParams } from "../../app/domain/pagination";
import { Ticket, TicketStatus } from "../../app/domain/ticket";
import { useNavigate } from "react-router-dom";
import TicketCard from "./components/TicketCard";

type ViewMode = "cards" | "list";

const ACCENT = "#ff6b3d";
const BG_DARK = "#0f141a";
const BORDER = "1px solid rgba(255,255,255,0.08)";
const TEXT_MUTED = "#c7ced6";

const labelColorByStatus: Record<TicketStatus, any> = {
  Open: "blue",
  InProgress: "orange",
  Resolved: "green",
  Closed: "grey",
};

const statusOptions = [
  { key: "open", value: "Open", text: "Otvoreno" },
  { key: "inprog", value: "InProgress", text: "Dodeljeno" },
  { key: "resolved", value: "Resolved", text: "Rešeno" },
  { key: "closed", value: "Closed", text: "Zatvoreno" },
];

export default observer(function TicketsGrid() {
  const { ticketStore, accountStore, chatStore } = useStore();
  const { tickets, loading, pagination } = ticketStore;
  const [viewMode, setViewMode] = useState<ViewMode>(
    (localStorage.getItem("tickets.viewMode") as ViewMode) || "cards"
  );
  const [openImageForId, setOpenImageForId] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  const role = accountStore.user?.role;
  const me = accountStore.user?.username;
  const canAssign = role === "Administrator";
  const canEdit = role === "Administrator" || role === "Technician";

  const techOptions = ticketStore.technicians.map((t) => ({
    key: t.userName,
    value: t.userName,
    text: t.userName,
    image: { avatar: true, src: t.image || "/user.png" },
  }));

  const onPageChange = (_: any, data: any) => {
    ticketStore.setPagingParams(new PagingParams(data.activePage as number, ticketStore.pagingParams.pageSize));
    ticketStore.loadTickets();
  };

   const parseAsUtcIfNoTz = (value: string | Date) => {
    if (value instanceof Date) return value;
    const s = value.trim();
    const hasTz = /Z|[+\-]\d{2}:\d{2}$/.test(s);
    return new Date(hasTz ? s : s + "Z");
  };

  const toggleView = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem("tickets.viewMode", mode);
  };

  if (loading) return <Loader active inline="centered" inverted content="Učitavanje..." />;

  if (!tickets.length) return <Message info content="Nema tiketa za zadate filtere." />;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12, gap: 8 }}>
        <Popup
          content="Prikaz kao kartice"
          position="top right"
          trigger={
            <Button
              icon
              circular
              onClick={() => toggleView("cards")}
              style={{
                background: viewMode === "cards" ? ACCENT : "rgba(255,255,255,0.06)",
                color: viewMode === "cards" ? "#0b0f14" : TEXT_MUTED,
              }}
            >
              <Icon name="grid layout" />
            </Button>
          }
        />
        <Popup
          content="Prikaz kao lista"
          position="top right"
          trigger={
            <Button
              icon
              circular
              onClick={() => toggleView("list")}
              style={{
                background: viewMode === "list" ? ACCENT : "rgba(255,255,255,0.06)",
                color: viewMode === "list" ? "#0b0f14" : TEXT_MUTED,
              }}
            >
              <Icon name="list ul" />
            </Button>
          }
        />
      </div>

      {viewMode === "cards" ? (
        <Grid stackable doubling columns={3} stretched>
          {tickets.map((t) => (
            <Grid.Column key={t.id} style={{ display: "flex" }}>
              <div style={{ width: "100%" }}>
                <TicketCard ticket={t} />
              </div>
            </Grid.Column>
          ))}
        </Grid>
      ) : (
        <div style={{ background: BG_DARK, border: BORDER, borderRadius: 12, overflow: "visible" }}>
          <Table
            inverted
            selectable
            unstackable
            basic="very"
            style={{ margin: 0, borderSpacing: 0, borderCollapse: "collapse" }}
          >
            <Table.Header>
              <Table.Row style={{ background: "#131921" }}>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Naslov</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Adresa</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Kreirao</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Dodeljeno</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Telefon</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Status</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Opis</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em" }}>Datum</Table.HeaderCell>
                <Table.HeaderCell style={{ padding: "0.8em 1em", textAlign: "center" }}>Akcije</Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {tickets.map((t) => {
                const raw = String(t.imageUrl || "").trim().replace(/\s/g, "");
                const imageSrc = !raw ? null : raw.startsWith("data:image/") ? raw : `data:image/jpeg;base64,${raw}`;
                const isAssignedTech = role === "Technician" && t.assigneeUsername === me;

                const onStatus = (_: any, data: DropdownProps) => {
                  if (data.value !== t.status) ticketStore.updateStatus(t.id, data.value as TicketStatus);
                };
                const onAssign = (_: any, data: DropdownProps) => {
                  if (data.value !== t.assigneeUsername) ticketStore.assign(t.id, data.value as string);
                };

                const shortDesc =
                  t.description && t.description.length > 80
                    ? t.description.slice(0, 80) + "..."
                    : t.description || "-";

                const buttonStyle: React.CSSProperties = {
                  background: "rgba(255,255,255,0.06)",
                  color: TEXT_MUTED,
                  minWidth: 110,
                  height: 32,
                  alignSelf: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                };

                return (
                  <Table.Row
                    key={t.id}
                    style={{
                      borderTop: "1px solid rgba(255,255,255,0.06)",
                      background: "#10161d",
                    }}
                  >
                   <Table.Cell style={{ padding: "0.8em 1em", maxWidth: 250 }}>
                      <Popup
                        content={t.subject}
                        position="top left"
                        style={{ maxWidth: 400, whiteSpace: "pre-wrap" }}
                        trigger={
                          <span style={{ color: TEXT_MUTED }}>
                            {t.subject && t.subject.length > 80
                              ? t.subject.slice(0, 80) + "..."
                              : t.subject || "-"}
                          </span>
                        }
                      />
                    </Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em" }}>{t.address}</Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em" }}>{t.ownerUsername}</Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em" }}>{t.assigneeUsername ?? "-"}</Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em" }}>{t.phone || "-"}</Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em" }}>
                      <Label color={labelColorByStatus[t.status]} basic>
                        {
                          ["Otvoreno", "Dodeljeno", "Rešeno", "Zatvoreno"][
                            ["Open", "InProgress", "Resolved", "Closed"].indexOf(t.status)
                          ]
                        }
                      </Label>
                    </Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em", maxWidth: 250 }}>
                      <Popup
                        content={t.description}
                        position="top left"
                        style={{ maxWidth: 400, whiteSpace: "pre-wrap" }}
                        trigger={<span style={{ color: TEXT_MUTED }}>{shortDesc}</span>}
                      />
                    </Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em" }}> {new Intl.DateTimeFormat("sr-RS", {
                dateStyle: "short",
                timeStyle: "short",
                timeZone: "Europe/Belgrade",
              }).format(parseAsUtcIfNoTz(t.createdAt as any))}</Table.Cell>
                    <Table.Cell style={{ padding: "0.8em 1em", textAlign: "center" }}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {isAssignedTech && (
                          <Button
                            icon
                            size="small"
                            onClick={async () => {
                              await chatStore.ensureAndOpen(t.ownerUsername);
                              navigate(`/chat`);
                            }}
                            style={buttonStyle}
                          >
                            <Icon name="paper plane" />
                            Poruka
                          </Button>
                        )}

                        {canEdit && (
                          <Dropdown
                            button
                            size="small"
                            className="icon"
                            icon="tasks"
                            text="Status"
                            options={statusOptions}
                            onChange={onStatus}
                            closeOnChange
                            upward={false}
                            style={{
                              ...buttonStyle,
                              textAlign: "left",
                            }}
                          />
                        )}

                        {canAssign && (
                          <Dropdown
                            button
                            size="small"
                            className="icon"
                            icon="user plus"
                            text="Dodeli"
                            options={techOptions}
                            onChange={onAssign}
                            closeOnChange
                            upward={false}
                            style={{
                              ...buttonStyle,
                              textAlign: "left",
                            }}
                          />
                        )}

                            {imageSrc ?  (
                          <Button
                            icon
                            size="small"
                            onClick={() => {
                              setImgError(false);
                              setOpenImageForId(t.id);
                            }}
                            style={buttonStyle}
                          >
                            <Icon name="image" />
                            Fotografija
                          </Button>
                        ) :  
                        <Button disabled style={{ visibility: "hidden" }}>
                                Placeholder
                          </Button>}
                      </div>

                      <Modal
                        open={openImageForId === t.id}
                        onClose={() => setOpenImageForId(null)}
                        size="large"
                        closeIcon
                        style={{ background: "#0b0f14" }}
                      >
                        <Modal.Header
                          style={{
                            background: "#0b0f14",
                            color: "#f4f6f8",
                            borderBottom: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          Fotografija tiketa
                        </Modal.Header>
                        <Modal.Content
                          style={{
                            background: "#0b0f14",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: 16,
                          }}
                        >
                          {!imageSrc || imgError ? (
                            <div
                              style={{
                                width: "100%",
                                minHeight: 320,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#c7ced6",
                                background: "rgba(255,255,255,0.03)",
                                border: "1px dashed rgba(255,255,255,0.12)",
                                borderRadius: 12,
                              }}
                            >
                              <Icon name="image outline" style={{ marginRight: 8 }} />
                              Nije moguće učitati sliku.
                            </div>
                          ) : (
                            <img
                              src={imageSrc}
                              alt="prilog tiketa"
                              onError={() => setImgError(true)}
                              style={{
                                display: "block",
                                borderRadius: 12,
                                maxWidth: "100%",
                                maxHeight: "80vh",
                                width: "auto",
                                height: "auto",
                                objectFit: "contain",
                              }}
                            />
                          )}
                        </Modal.Content>
                      </Modal>
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
          <Pagination
            activePage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </>
  );
});
