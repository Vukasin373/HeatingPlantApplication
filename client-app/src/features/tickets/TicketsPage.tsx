import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { Container, Header, Segment, Button, Icon, Grid } from "semantic-ui-react";
import { useStore } from "../../app/stores/store";
import TicketsFilters from "./TicketsFilters";
import TicketsGrid from "./TicketsGrid";
import TicketCreateForm from "./create/TicketCreateForm";

const colors = { bgDark: "#0f141a", bgDarker: "#0b0f14", textMuted: "#c7ced6", accent: "#ff6b3d" };
const fullBleed = { width: "100vw", marginLeft: "calc(50% - 50vw)", marginRight: "calc(50% - 50vw)" } as const;
const layoutOffsetTop = "-7em";

export default observer(function TicketsPage() {
  const { ticketStore, accountStore, modalStore } = useStore();
  const user = accountStore.user;

  useEffect(() => {
    ticketStore.reset();
    ticketStore.setRoleFilter(user?.role, user?.username);
    if (user?.username) {
      ticketStore.loadTickets();
      ticketStore.loadTechnicians();
      ticketStore.loadTicketOwnerUsers();
    }
  }, [user?.role, user?.username, ticketStore]);

  const roleBadge =
    user?.role === "Administrator" ? "Administrator" : user?.role === "Technician" ? "Tehničar" : "Korisnik";

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Segment
        inverted
        textAlign="left"
        style={{
          ...fullBleed,
          marginTop: layoutOffsetTop,
          minHeight: 180,
          padding: "6.5em 0 2em",
          background:
            "linear-gradient(180deg, rgba(11,15,20,0.86) 0%, rgba(11,15,20,0.95) 60%, rgba(11,15,20,1) 100%)",
        }}
        vertical
      >
        <Container>
          <Header as="h1" inverted style={{ fontWeight: 800, marginBottom: 0 }}>
            Prijave
          </Header>
          <div style={{ color: colors.textMuted }}>
            Pregled tiketa - uloga: <strong style={{ color: "white" }}>{roleBadge}</strong>
          </div>
          <div style={{ marginTop: 12 }}>
            <Button
              primary
              onClick={() => modalStore.openModal(<TicketCreateForm />)}
              style={{ background: "#ff6b3d", color: "#0b0f14", fontWeight: 700 }}
            >
              Novi tiket
            </Button>
          </div>
        </Container>
      </Segment>

      <Segment
        vertical
        style={{
          ...fullBleed,
          padding: "1.2em 0 3.2em",
          backgroundColor: colors.bgDark,
          flex: 1,
          display: "flex",
        }}
      >
        <Container style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <TicketsFilters />
          <div style={{ flex: 1, minHeight: 0 }}>
            <TicketsGrid />
          </div>
        </Container>
      </Segment>

      <Segment inverted vertical style={{ ...fullBleed, padding: "2.2em 0", backgroundColor: colors.bgDarker }}>
        <Container>
          <Grid stackable>
            <Grid.Row columns={2}>
              <Grid.Column>
                <Header as="h4" inverted>
                  <Icon name="fire" style={{ color: colors.accent }} />
                  <Header.Content>Toplana Niš</Header.Content>
                </Header>
                <p style={{ color: colors.textMuted }}>
                  Platforma za prijavu kvarova i praćenje intervencija na mreži daljinskog grejanja.
                </p>
              </Grid.Column>
              <Grid.Column textAlign="right">
                <span style={{ color: colors.textMuted }}>© {new Date().getFullYear()} Toplana Niš</span>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </Container>
      </Segment>
    </div>
  );
});
