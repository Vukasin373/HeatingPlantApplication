import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { Button, Form } from "semantic-ui-react";
import { useStore } from "../../../app/stores/store";
import { TicketPriority } from "../../../app/domain/ticket";

const priorities = [
  { key: "low", value: "Low", text: "Nizak" },
  { key: "med", value: "Medium", text: "Srednji" },
  { key: "high", value: "High", text: "Visok" },
  { key: "crt", value: "Critical", text: "Kritično" },
];

export default observer(function TicketCreateForm() {
  const { ticketStore, modalStore } = useStore();
  const [form, setForm] = useState<{
    subject: string;
    description: string;
    address: string;
    phone: string;
    priority: TicketPriority;
    image?: File;
  }>({
    subject: "",
    description: "",
    address: "",
    phone: "",
    priority: "Low",
  });

  const submit = async () => {
    await ticketStore.createTicket(form);
    modalStore.closeModal();
  };

  const colors = {
    overlay: "rgba(0,0,0,0.6)",
    bgDark: "#0f141a",
    textMuted: "#c7ced6",
    accent: "#ff6b3d",
    placeholder: "#6b7280",
  };

  return (
    <div
      className="ticket-form-overlay-wrapper"
      style={{
        position: "fixed",
        inset: 0,
        background: colors.overlay,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={modalStore.closeModal}
    >
      <style>{`
        .ticket-form-overlay-wrapper .ui.modal {
          background: transparent !important;
          box-shadow: none !important;
        }
        .ticket-form-overlay-wrapper .ui.modal > .content,
        .ticket-form-overlay-wrapper .ui.modal > .actions {
          background: transparent !important;
          border: none !important;
          padding: 0 !important;
          box-shadow: none !important;
        }
        .ticket-form-overlay-wrapper .ui.modal > i.close.icon {
          display: none !important;
        }
        .ticket-form .ui.form .field>label { color:${colors.textMuted}; }
        .ticket-form .ui.input>input,
        .ticket-form textarea,
        .ticket-form .ui.selection.dropdown {
          width:100%;
          max-width:100%;
          box-sizing:border-box;
        }
        .ticket-form .ui.selection.dropdown>.menu { right:0; left:0; }
        .ticket-form .ui.form .field { margin-bottom: 14px; }
        .ticket-form .actions {
          display:flex;
          justify-content:flex-end;
          gap:8px;
          margin-top: 10px;
        }
        .ticket-form .ui.input input::placeholder,
        .ticket-form textarea::placeholder {
          color: ${colors.placeholder} !important;
          opacity: 1 !important;
        }
        .ticket-form .ui.dropdown > .default.text {
          color: ${colors.placeholder} !important;
        }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "640px",
          maxWidth: "92vw",
          backgroundColor: colors.bgDark,
          borderRadius: 14,
          padding: "2rem",
          boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
          border: "none",
          outline: "none",
          color: "#fff",
        }}
        className="ticket-form"
      >
        <h3 style={{ marginTop: 0 }}>Novi tiket</h3>

        <Form>
          <Form.Input
            label="Predmet"
            placeholder="Kratak opis problema"
            value={form.subject}
            onChange={(e, { value }) =>
              setForm({ ...form, subject: String(value) })
            }
          />
          <Form.TextArea
            label="Opis"
            placeholder="Detaljniji opis"
            value={form.description}
            onChange={(e, { value }) =>
              setForm({ ...form, description: String(value) })
            }
          />
          <Form.Input
            label="Adresa"
            placeholder="Ulica i broj"
            value={form.address}
            onChange={(e, { value }) =>
              setForm({ ...form, address: String(value) })
            }
            autoComplete="off"
          />
          <Form.Input
            label="Telefon"
            placeholder="Kontakt telefon"
            value={form.phone}
            onChange={(e, { value }) =>
              setForm({ ...form, phone: String(value) })
            }
          />
          <Form.Input
            label="Slika (opciono)"
            type="file"
            accept="image/*"
            onChange={(e) =>
              setForm({ ...form, image: e.currentTarget.files?.[0] })
            }
          />
        </Form>

        <div className="actions">
          <Button onClick={modalStore.closeModal}>Otkaži</Button>
          <Button
            primary
            onClick={submit}
            style={{ background: colors.accent, color: "#0b0f14" }}
          >
            Sačuvaj
          </Button>
        </div>
      </div>
    </div>
  );
});
