import { observer } from "mobx-react-lite";
import React from "react";
import { Link } from "react-router-dom";
import { Button, Container, Divider, Grid, Header, Icon, Segment, Card, List, Step } from "semantic-ui-react";
import { useStore } from "../../app/stores/store";
import LoginForm from "../users/LoginForm";
import RegisterForm from "../users/RegisterForm";

export default observer(function HomePage() {
  const { modalStore, commonStore } = useStore();
  const [/* sidebarVisible */, /* setSidebarVisible */] = React.useState(false); 

  const colors = {
    bgDark: "#0f141a",
    bgDarker: "#0b0f14",
    textLight: "#f4f6f8",
    textMuted: "#c7ced6",
    accent: "#ff6b3d",
    cardBorder: "1px solid rgba(255,255,255,0.08)",
  };
  
const fullBleed = {
  width: "100vw",
  marginLeft: "calc(50% - 50vw)",
  marginRight: "calc(50% - 50vw)",
} as const;

  const isAuthed = !!commonStore.token;

  return (
    <>
      <Segment
        inverted
        textAlign="center"
        style={{
          minHeight: "92vh",
          padding: "9em 0 6em",
          background: `
            linear-gradient(180deg, rgba(11,15,20,0.82) 0%, rgba(11,15,20,0.92) 60%, rgba(11,15,20,1) 100%),
            url('/images/heat-network.jpg') center / cover no-repeat
          `,
        }}
        vertical
      >
        <Container text>
          <Header
            as="h1"
            content="Prijava kvara - brzo i jednostavno"
            inverted
            style={{ fontSize: "3.2em", fontWeight: 800, marginBottom: "0.2em", letterSpacing: "0.5px", lineHeight: 1.1 }}
          />
          <Header
            as="h2"
            content="Pomozi da mreža grejanja radi pouzdano - prijavi curenje, hladne radijatore ili sumnjiv miris u par koraka."
            inverted
            style={{ fontSize: "1.35em", fontWeight: 400, color: "#c7ced6", marginBottom: "2em" }}
          />

          {isAuthed ? (
            <Button primary size="huge" as={Link} to="/tickets" style={{ backgroundColor: "#ff6b3d", color: "#0b0f14" }}>
              <Icon name="send" />
              Nova prijava
            </Button>
          ) : (
            <>
              <Button
                primary
                size="huge"
                onClick={() => modalStore.openModal(<LoginForm />)}
                style={{ backgroundColor: "#ff6b3d", color: "#0b0f14", marginRight: "0.8em" }}
              >
                <Icon name="sign-in" />
                Prijavi se
              </Button>
              <Button basic inverted size="huge" onClick={() => modalStore.openModal(<RegisterForm />)}>
                <Icon name="signup" />
                Napravi nalog
              </Button>
            </>
          )}

          <Divider hidden />

          <Container text>
            <Step.Group widths={3} stackable="tablet">
              <Step>
                <Icon name="map marker alternate" />
                <Step.Content>
                  <Step.Title>Lokacija</Step.Title>
                  <Step.Description>Unesi adresu i kratak opis problema</Step.Description>
                </Step.Content>
              </Step>
              <Step>
                <Icon name="photo" />
                <Step.Content>
                  <Step.Title>Fotografija</Step.Title>
                  <Step.Description>Dodaj sliku da ubrzaš dijagnostiku</Step.Description>
                </Step.Content>
              </Step>
              <Step>
                <Icon name="clock" />
                <Step.Content>
                  <Step.Title>Status</Step.Title>
                  <Step.Description>Prati rešavanje u realnom vremenu</Step.Description>
                </Step.Content>
              </Step>
            </Step.Group>
          </Container>
        </Container>
      </Segment>

      <Segment vertical style={{ padding: "0.5em 0", backgroundColor: "#0b0f14" }}>
        <Container>
          <Grid stackable columns={3}>
            <Grid.Row>
              <Grid.Column>
                <Card fluid raised style={{ backgroundColor: "#0f141a", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Card.Content>
                    <Icon name="wrench" size="big" style={{ color: "#ff6b3d" }} />
                    <Header as="h3" style={{ marginTop: "0.6em", color: "white" }}>
                      Brza intervencija
                    </Header>
                    <p style={{ color: "#c7ced6" }}>
                      Prijave stižu direktno timu održavanja, što skraćuje vreme izlaska na teren i otklanjanja kvara.
                    </p>
                  </Card.Content>
                </Card>
              </Grid.Column>
              <Grid.Column>
                <Card fluid raised style={{ backgroundColor: "#0f141a", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Card.Content>
                    <Icon name="bell" size="big" style={{ color: "#ff6b3d" }} />
                    <Header as="h3" style={{ marginTop: "0.6em", color: "white" }}>
                      Obaveštenja o statusu
                    </Header>
                    <p style={{ color: "#c7ced6" }}>
                      Dobijaj ažuriranja kada je izlazak zakazan, kada je kvar lociran i kada je saniran.
                    </p>
                  </Card.Content>
                </Card>
              </Grid.Column>
              <Grid.Column>
                <Card fluid raised style={{ backgroundColor: "#0f141a", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Card.Content>
                    <Icon name="shield alternate" size="big" style={{ color: "#ff6b3d" }} />
                    <Header as="h3" inverted style={{ marginTop: "0.6em", color: "white" }}>
                      Bezbednost i pouzdanost
                    </Header>
                    <p style={{ color: "#c7ced6" }}>
                      Jedinstvena platforma Toplane Niš - pregledna evidencija i transparentnost svake prijave.
                    </p>
                  </Card.Content>
                </Card>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </Container>
      </Segment>

      <Segment vertical style={{ padding: "4.5em 0", backgroundColor: "#0f141a" }}>
        <Container text>
          <Header as="h2" inverted>
            Spreman/na da prijaviš kvar?
          </Header>
          <p style={{ color: "#c7ced6" }}>
            Najčešći problemi: <strong style={{ color: "#f4f6f8" }}>hladni radijatori</strong>,{" "}
            <strong style={{ color: "#f4f6f8" }}>curenje</strong>,{" "}
            <strong style={{ color: "#f4f6f8" }}>zveckanje u instalaciji</strong>,{" "}
            <strong style={{ color: "#f4f6f8" }}>neprijatan miris</strong>. Što više detalja dodaš, to brže možemo da reagujemo.
          </p>
          <List bulleted style={{ color: "#f4f6f8" }}>
            <List.Item>Precizna adresa i sprat</List.Item>
            <List.Item>Opis simptoma (kada se javlja, jačina, trajanje)</List.Item>
            <List.Item>Fotografija (ako je moguće)</List.Item>
          </List>
        </Container>
      </Segment>

     <Segment
             inverted
             vertical
             style={{ ...fullBleed, padding: "2.2em 0", backgroundColor: colors.bgDarker }}
           >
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
                     <span style={{ color: colors.textMuted }}>
                       © {new Date().getFullYear()} Toplana Niš
                     </span>
                   </Grid.Column>
                 </Grid.Row>
               </Grid>
             </Container>
           </Segment>
    </>
  );
});
