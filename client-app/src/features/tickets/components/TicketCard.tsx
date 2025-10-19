import React, { useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import {
  Button,
  Card,
  Dropdown,
  DropdownProps,
  Icon,
  Image,
  Label,
  Modal,
  Popup,
} from "semantic-ui-react";
import { useStore } from "../../../app/stores/store";
import { Ticket, TicketStatus } from "../../../app/domain/ticket";
import { useNavigate } from "react-router-dom";

const labelColorByStatus: Record<TicketStatus, any> = {
  Open: "blue",
  InProgress: "orange",
  Resolved: "green",
  Closed: "grey",
};

export default observer(function TicketCard({ ticket }: { ticket: Ticket }) {
  const { ticketStore, accountStore, chatStore } = useStore(); 
  const role = accountStore.user?.role;

  const canAssign = role === "Administrator";
  const canEdit = role === "Administrator" || role === "Technician";

  const navigate = useNavigate();
  const me = accountStore.user?.username ?? accountStore.user?.username; 
  const isAssignedTech = role === "Technician" && ticket.assigneeUsername === me;

  const [imgOpen, setImgOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const imageSrc = useMemo(() => {
    if (!ticket.imageUrl) return null;
    const raw = String(ticket.imageUrl).trim().replace(/\s/g, "");
    if (raw.startsWith("data:image/")) return raw;
    return `data:image/jpeg;base64,${raw}`;
  }, [ticket.imageUrl]);

  const statusOptions = [
    { key: "open", value: "Open", text: "Otvoreno" },
    { key: "inprog", value: "InProgress", text: "Dodeljeno" },
    { key: "resolved", value: "Resolved", text: "Rešeno" },
    { key: "closed", value: "Closed", text: "Zatvoreno" },
  ];

  const techOptions = ticketStore.technicians.map((t) => ({
    key: t.userName,
    value: t.userName,
    text: t.userName,
    image: { avatar: true, src: t.image || "/user.png" },
  }));

  const onStatus = (_: any, data: DropdownProps) => {
    if (data.value !== ticket.status) {
      ticketStore.updateStatus(ticket.id, data.value as TicketStatus);
    }
  };

  const onAssign = (_: any, data: DropdownProps) => {
    if (data.value !== ticket.assigneeUsername) {
      ticketStore.assign(ticket.id, data.value as string);
    }
  };

  const parseAsUtcIfNoTz = (value: string | Date) => {
    if (value instanceof Date) return value;
    const s = value.trim();
    const hasTz = /Z|[+\-]\d{2}:\d{2}$/.test(s);
    return new Date(hasTz ? s : s + "Z");
  };

  const PHOTO_BTN_STYLE: React.CSSProperties = { width: "100%", minHeight: 36 };

  return (
    <>
      <Card
        fluid
        raised
        style={{
          backgroundColor: "#0f141a",
          color: "#f4f6f8",
          border: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "visible", 
          borderRadius: 12,
        }}
      >
        <Card.Content style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Image
            size="mini"
            circular
            src={"/user.png"}
            onError={(e: any) => (e.currentTarget.src = "/user.png")}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Card.Header
              style={{
                color: "#f4f6f8",
                fontWeight: 700,
                marginBottom: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={ticket.subject}
            >
              {ticket.subject}
            </Card.Header>
            <Card.Meta style={{ color: "#c7ced6" }}>
              {ticket.address} -{" "}
              {new Intl.DateTimeFormat("sr-RS", {
                dateStyle: "short",
                timeStyle: "short",
                timeZone: "Europe/Belgrade",
              }).format(parseAsUtcIfNoTz(ticket.createdAt as any))}
            </Card.Meta>
          </div>

          <div style={{ width: 30, height: 30 }}>
            {imageSrc ? (
              <Popup
                content="Otvori fotografiju"
                position="top center"
                trigger={
                  <Button
                    icon
                    circular
                    size="mini"
                    onClick={() => {
                      setImgError(false);
                      setImgOpen(true);
                    }}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      color: "#c7ced6",
                      width: 30,
                      height: 30,
                      padding: 0,
                    }}
                  >
                    <Icon name="image" />
                  </Button>
                }
              />
            ) : null}
          </div>
        </Card.Content>

        <Card.Content style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <Card.Description
            style={{
              color: "#c7ced6",
              marginTop: 6,
              display: "-webkit-box",
              WebkitLineClamp: 4,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: 88,
            }}
          >
            {ticket.description}
          </Card.Description>
        </Card.Content>

        <Card.Content extra style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Label color={labelColorByStatus[ticket.status]} basic>
              Status: {
                ["Otvoreno", "Dodeljeno", "Rešeno", "Zatvoreno"][
                  ["Open", "InProgress", "Resolved", "Closed"].indexOf(ticket.status)
                ]
              }
            </Label>
            <Label basic icon>
              <Icon name="user" />
              Kreirao: {ticket.ownerUsername}
            </Label>
            <Label basic icon>
              <Icon name="user" />
              Dodeljeno: {ticket.assigneeUsername ?? "-"}
            </Label>
            <Label basic icon>
              <Icon name="phone" />
              {ticket.phone || "-"}
            </Label>
          </div>
        </Card.Content>

        {(canEdit || canAssign || imageSrc) && (
          <Card.Content
            extra
            style={{
              borderTop: "1px solid rgba(255,255,255,0.08)",
              overflow: "visible",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: 10,
              }}
            >

                {isAssignedTech && (
           <Button
  icon
  labelPosition="left"
  onClick={async () => {
    await chatStore.ensureAndOpen(ticket.ownerUsername);
    navigate(`/chat`);
  }}
  style={{ ...PHOTO_BTN_STYLE, textAlign: 'left', justifyContent: 'flex-start' }} 
>
  <Icon name="paper plane" />
  Pošalji poruku
</Button>
              )}
              
              {canEdit && (
                <Dropdown
                  button
                  className="icon"
                  labeled
                  icon="tasks"
                  text="Promeni status"
                  options={statusOptions}
                  onChange={onStatus}
                  closeOnChange
                  menu={{ style: { zIndex: 10000 }, scrolling: true }}
                  style={{ width: "100%" }}
                />
              )}

              {canAssign && (
                <Dropdown
                  button
                  labeled
                  className="icon"
                  icon="user plus"
                  text="Dodeli tehničaru"
                  options={techOptions}
                  onChange={onAssign}
                  closeOnChange
                  menu={{ style: { zIndex: 10000 }, scrolling: true }}
                  style={{ width: "100%" }}
                />
              )}

              {imageSrc ? (
                <Button
                  icon
                  labelPosition="left"
                  onClick={() => {
                    setImgError(false);
                    setImgOpen(true);
                  }}
                  style={{...PHOTO_BTN_STYLE, textAlign: 'left', justifyContent: 'flex-start'}}
                >
                  <Icon name="image" />
                  Prikaži fotografiju
                </Button>
              ) : (
                <Button disabled style={{ ...PHOTO_BTN_STYLE, visibility: "hidden" }}>
                  Placeholder
                </Button>
              )}

            
            </div>
          </Card.Content>
        )}
      </Card>

      <Modal
        open={imgOpen}
        onClose={() => setImgOpen(false)}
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
    </>
  );
});
