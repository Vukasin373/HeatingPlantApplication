import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Container, Icon, Menu, Sidebar, Image, Dropdown, Label } from "semantic-ui-react";
import { useStore } from "../stores/store";
import LoginForm from "../../features/users/LoginForm";
import RegisterForm from "../../features/users/RegisterForm";

const colors = {
  bgDark: "#0f141a",
  textLight: "#f4f6f8",
  textMuted: "#c7ced6",
  accent: "#ff6b3d",
};

export default observer(function NavigationBar() {
  const { modalStore, commonStore, accountStore, chatStore } = useStore();
  const [sidebarVisible, setSidebarVisible] = React.useState(false);

  const isAuthed = !!commonStore.token;
  const user = accountStore.user as any;
  const displayName = user?.displayName || user?.userName || user?.username || "Korisnik";
  const avatarSrc = user?.image || "/user.png";

  useEffect(() => {
    if (isAuthed) {
      chatStore.connect();
      chatStore.loadConversations();
    }
  }, [isAuthed, chatStore]);

  const unread = chatStore.unreadTotal;

  return (
    <>
      <style>{`
        .nav-bar-menu .ui.dropdown .menu.nav-dd-menu {
          background-color: ${colors.bgDark} !important;
          border: 1px solid rgba(255,255,255,0.1) !important;
          min-width: 180px;
        }
        .nav-bar-menu .ui.dropdown .menu.nav-dd-menu:after {
          background: ${colors.bgDark} !important;
          box-shadow: 1px -1px 0 0 rgba(255,255,255,0.1) !important;
        }
        .nav-bar-menu .ui.dropdown .menu.nav-dd-menu:before {
          background: ${colors.bgDark} !important;
        }
        .nav-bar-menu .ui.dropdown .menu.nav-dd-menu > .item {
          color: ${colors.textLight} !important;
        }
        .nav-bar-menu .ui.dropdown .menu.nav-dd-menu > .item .icon {
          color: ${colors.textLight} !important;
        }
        .nav-bar-menu .ui.dropdown .menu.nav-dd-menu > .item:hover {
          background: rgba(255,255,255,0.06) !important;
          color: #ffffff !important;
        }
      `}</style>

      <Menu
        fixed="top"
        inverted
        borderless
        className="nav-bar-menu"
        style={{ backgroundColor: colors.bgDark }}
      >
        <Container>
          <Menu.Item header as={Link} to="/">
            <Icon name="fire" size="large" style={{ marginRight: "0.6em", color: colors.accent }} />
            Toplana Niš
          </Menu.Item>

          <Menu.Item as={NavLink} to="/about">
            <Icon name="info circle" />
            O nama
          </Menu.Item>

          {isAuthed && (
            <>
              <Menu.Item as={NavLink} to="/tickets">
                <Icon name="list" />
                Prijave
              </Menu.Item>

              <Menu.Item as={NavLink} to="/chat" style={{ position: "relative" }}>
                <Icon name="chat" />
                Chat
                {unread > 0 && (
                  <Label
                    circular
                    color="red"
                    size="mini"
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      transform: "translate(50%,-50%)",
                    }}
                  >
                    {unread}
                  </Label>
                )}
              </Menu.Item>
            </>
          )}

          <Menu.Menu position="right">
            {isAuthed && (
              <Dropdown
                item
                pointing="top right"
                trigger={
                  <span style={{ display: "flex", alignItems: "center", gap: "0.6em" }}>
                    <Image
                      avatar
                      src={avatarSrc}
                      alt="avatar"
                      style={{ border: "1px solid rgba(255,255,255,0.15)" }}
                    />
                    <span style={{ color: colors.textLight, fontWeight: 700 }}>{displayName}</span>
                  </span>
                }
              >
                <Dropdown.Menu className="nav-dd-menu">
                  <Dropdown.Item onClick={() => accountStore.logout()}>
                    <Icon name="sign-out" />
                    Odjavi se
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            )}

            {!isAuthed ? (
              <>
                <Menu.Item onClick={() => modalStore.openModal(<LoginForm />)}>
                  <Icon name="sign-in" /> Prijavi se
                </Menu.Item>
                <Menu.Item onClick={() => modalStore.openModal(<RegisterForm />)}>
                  <Icon name="signup" /> Registruj se
                </Menu.Item>
              </>
            ) : null}

            <Menu.Item onClick={() => setSidebarVisible(true)} className="mobile-only">
              <Icon name="sidebar" />
            </Menu.Item>
          </Menu.Menu>
        </Container>
      </Menu>

      <Sidebar
        as={Menu}
        animation="overlay"
        icon="labeled"
        inverted
        vertical
        visible={sidebarVisible}
        onHide={() => setSidebarVisible(false)}
        width="thin"
        style={{ backgroundColor: colors.bgDark }}
      >
        {isAuthed && (
          <Menu.Item header style={{ cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Image avatar src={avatarSrc} alt="avatar" />
              <div style={{ textAlign: "left" }}>
                <div style={{ fontWeight: 700, color: colors.textLight }}>{displayName}</div>
                <div style={{ fontSize: 12, color: colors.textMuted }}>Prijavljen</div>
              </div>
            </div>
          </Menu.Item>
        )}

        <Menu.Item as={NavLink} to="/about" onClick={() => setSidebarVisible(false)}>
          <Icon name="info circle" /> O nama
        </Menu.Item>

        {isAuthed && (
          <>
            <Menu.Item as={NavLink} to="/tickets" onClick={() => setSidebarVisible(false)}>
              <Icon name="list" /> Prijave
            </Menu.Item>
            <Menu.Item as={NavLink} to="/chat" onClick={() => setSidebarVisible(false)}>
              <Icon name="chat" /> Chat
              {unread > 0 && <Label circular color="red" size="mini" style={{ marginLeft: 6 }}>{unread}</Label>}
            </Menu.Item>
          </>
        )}

        {!isAuthed ? (
          <>
            <Menu.Item onClick={() => modalStore.openModal(<LoginForm />)}>
              <Icon name="sign-in" /> Prijavi se
            </Menu.Item>
            <Menu.Item onClick={() => modalStore.openModal(<RegisterForm />)}>
              <Icon name="signup" /> Registruj se
            </Menu.Item>
          </>
        ) : (
          <Menu.Item onClick={() => accountStore.logout()}>
            <Icon name="sign-out" /> Odjavi se
          </Menu.Item>
        )}

        <Menu.Item onClick={() => setSidebarVisible(false)}>
          <Icon name="close" /> Zatvori
        </Menu.Item>
      </Sidebar>
    </>
  );
});
