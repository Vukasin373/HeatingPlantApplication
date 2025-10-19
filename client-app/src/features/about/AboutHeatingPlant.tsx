import React from "react";
import {
  Segment,
  Container,
  Header,
  Grid,
  Card,
  Icon,
  Button,
  List,
  Divider,
  Label,
} from "semantic-ui-react";

const colors = {
  bgDark: "#0f141a",
  bgDarker: "#0b0f14",
  textLight: "#f4f6f8",
  textMuted: "#c7ced6",
  accent: "#ff6b3d",
};

const accentStrip = {
  background:
    "linear-gradient(90deg, rgba(255,107,61,0.22) 0%, rgba(255,107,61,0.06) 100%)",
};

const fullBleed = {
  width: "100vw",
  marginLeft: "calc(50% - 50vw)",
  marginRight: "calc(50% - 50vw)",
} as const;

const AboutHeatingPlant: React.FC = () => {
  const address = "Blagoja Parovića 3, 18105 Niš, Srbija";
  const mapsQuery = encodeURIComponent(address);
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const mapsEmbed = `https://www.google.com/maps?q=${mapsQuery}&output=embed`;

  const StatCard = ({
    label,
    value,
    hint,
  }: {
    label: string;
    value: string;
    hint: string;
  }) => (
    <Card
      fluid
      raised
      style={{
        backgroundColor: colors.bgDark,
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <Card.Content>
        <Label
          size="mini"
          style={{
            backgroundColor: "rgba(255,255,255,0.06)",
            color: colors.textLight,
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          {label}
        </Label>
        <Header
          as="h2"
          style={{ marginTop: "0.35em", color: colors.textLight }}
        >
          {value}
        </Header>
        <div style={{ color: colors.textMuted }}>{hint}</div>
      </Card.Content>
    </Card>
  );

  return (
    <>
      <Segment
        inverted
        textAlign="left"
        style={{
          ...fullBleed,
          minHeight: 460,
          padding: "7.5em 0 5em",
          background: `
            linear-gradient(180deg, rgba(11,15,20,0.86) 0%, rgba(11,15,20,0.95) 60%, rgba(11,15,20,1) 100%),
            url('/images/heat-network.jpg') center / cover no-repeat
          `,
        }}
        vertical
      >
        <Container text>
     

          <Header
            as="h1"
            content="O Toplani Niš"
            inverted
            style={{ fontSize: "3em", fontWeight: 800, marginBottom: "0.2em" }}
          />
          <Header
            as="h3"
            content="Centralizovano, pouzdano i efikasno grejanje za domaćinstva i privredu."
            inverted
            style={{ color: colors.textMuted, fontWeight: 400, marginBottom: "1.2em" }}
          />

          <Button
            as="a"
            href={mapsLink}
            target="_blank"
            rel="noopener"
            size="large"
            style={{ backgroundColor: colors.accent, color: "#0b0f14", fontWeight: 700 }}
          >
            <Icon name="map" />
            Pronađi lokaciju
          </Button>
          <Button
            basic
            inverted
            as="a"
            href={mapsLink}
            target="_blank"
            rel="noopener"
            size="large"
            style={{ marginLeft: "0.8em" }}
          >
            <Icon name="map marker alternate" />
            {address}
          </Button>
        </Container>
      </Segment>

      <Segment
        vertical
        style={{ ...fullBleed, padding: "2.5em 0", backgroundColor: colors.bgDarker }}
      >
        <Container>
          <Grid stackable columns={2}>
            <Grid.Row>
              <Grid.Column>
                <StatCard
                  label="Korisnika na mreži"
                  value="25,000+"
                  hint="Domaćinstva i poslovni objekti"
                />
              </Grid.Column>
              <Grid.Column>
                <StatCard
                  label="Prosečno vreme reakcije"
                  value="< 2h"
                  hint="Tokom grejne sezone"
                />
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </Container>
      </Segment>

      <Segment
        vertical
        style={{ ...fullBleed, padding: "4em 0", backgroundColor: colors.bgDark }}
      >
        <Container>
          <Grid stackable columns={2}>
            <Grid.Column width={10}>
              <Card fluid raised style={{ backgroundColor: colors.bgDarker }}>
                <div style={{ ...accentStrip, padding: "0.9em 1.2em" }}>
                  <Header as="h4" inverted style={{ margin: 0 }}>
                    <Icon name="info circle" style={{ color: colors.accent }} />
                    <Header.Content>Osnovni podaci</Header.Content>
                  </Header>
                </div>
                <Card.Content>
                  <List relaxed>
                    <List.Item>
                      <Icon name="building outline" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Sedište: <strong>Blagoja Parovića 3, Niš</strong>
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="birthday cake" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Datum osnivanja: <strong>12.06.1973.</strong>
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="users" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Zaposleni: <strong>~225</strong>
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="factory" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Toplotni izvori: <strong>14</strong> · Kapacitet:{" "}
                        <strong>246,56 MW</strong>
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="thermometer half" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Proizvodnja (godišnje): <strong>≈235.000 MWh</strong>
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="pie chart" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Energenti: <strong>90% prirodni gas</strong>,{" "}
                        <strong>10% mazut</strong>
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="home" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        Korisnici: <strong>81,25% stambeni</strong> /{" "}
                        <strong>18,75% poslovni</strong>
                      </List.Content>
                    </List.Item>
                  </List>
                </Card.Content>
              </Card>
            </Grid.Column>

            <Grid.Column width={6}>
              <Card fluid raised style={{ backgroundColor: colors.bgDarker }}>
                <div style={{ ...accentStrip, padding: "0.9em 1.2em" }}>
                  <Header as="h4" inverted style={{ margin: 0 }}>
                    <Icon name="address card outline" style={{ color: colors.accent }} />
                    <Header.Content>Kontakt informacije</Header.Content>
                  </Header>
                </div>
                <Card.Content>
                  <List relaxed>
                    <List.Item>
                      <Icon name="mobile alternate" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        0800 200 018, 4230-789
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="mail outline" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        nitop@nitoplana.rs
                      </List.Content>
                    </List.Item>
                    <List.Item>
                      <Icon name="map marker alternate" style={{ color: colors.accent }} />
                      <List.Content style={{ color: colors.textLight }}>
                        {address}
                      </List.Content>
                    </List.Item>
                  </List>
                  <Divider style={{ borderTopColor: "rgba(255,255,255,0.08)" }} />
                  <div style={{ height: 260, borderRadius: 4, overflow: "hidden" }}>
                    <iframe
                      title="Mapa Toplana Niš"
                      src={mapsEmbed}
                      style={{ border: 0, width: "100%", height: "100%" }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                    <Button
                      as="a"
                      href={mapsLink}
                      target="_blank"
                      rel="noopener"
                      size="small"
                      style={{ backgroundColor: colors.accent, color: "#0b0f14", fontWeight: 700 }}
                    >
                      <Icon name="location arrow" />
                      Rute
                    </Button>
                  </div>
                </Card.Content>
              </Card>
            </Grid.Column>
          </Grid>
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
};

export default AboutHeatingPlant;
