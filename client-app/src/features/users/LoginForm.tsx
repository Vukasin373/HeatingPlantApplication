import { ErrorMessage, Form, Formik } from "formik";
import { Button, Header, Label, Icon } from "semantic-ui-react";
import CustomTextInput from "../tickets/forms/CustomTextInput";
import { useStore } from "../../app/stores/store";
import { observer } from "mobx-react-lite";
import React from "react";

type LoginFormProps = {
  open?: boolean;
  onClose?: () => void;
};

export default observer(function LoginForm({ open, onClose }: LoginFormProps) {
  const { accountStore } = useStore();

  const [internalOpen, setInternalOpen] = React.useState(open ?? true);
  React.useEffect(() => {
    if (typeof open === "boolean") setInternalOpen(open);
  }, [open]);

  const isOpen = typeof open === "boolean" ? open : internalOpen;
  const handleClose = () => {
    if (onClose) onClose();
    else setInternalOpen(false);
  };

  if (!isOpen) return null;

  const colors = {
    overlay: "rgba(0,0,0,0.6)",
    bgDark: "#0f141a",
    textMuted: "#c7ced6",
    accent: "#ff6b3d",
  };

  return (
    <div
      className="login-form-overlay-wrapper"
      style={{
        position: "fixed",
        inset: 0,
        background: colors.overlay,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()} 
        style={{
          position: "relative",
          width: "min(92vw, 460px)",
          backgroundColor: colors.bgDark,
          borderRadius: 14,
          padding: "2rem",
          boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
          border: "none",
          outline: "none",
        }}
      >
        <Formik
          initialValues={{ email: "", password: "", error: null as any }}
          onSubmit={(values, { setErrors }) =>
            accountStore
              .login(values)
              .catch(() =>
                setErrors({ error: "Neispravan email ili lozinka." })
              )
          }
        >
          {({ handleSubmit, isSubmitting, errors, dirty }) => (
            <Form className="ui form" onSubmit={handleSubmit}>
              <Header
                as="h2"
                inverted
                textAlign="center"
                style={{ marginBottom: "0.25rem" }}
              >
                <Icon
                  name="fire"
                  style={{ color: colors.accent, marginRight: "0.35rem" }}
                />
                Prijavi se
              </Header>
              <Header.Subheader
                style={{
                  textAlign: "center",
                  color: colors.textMuted,
                  marginBottom: "1.25rem",
                }}
              >
                Unesi svoje podatke za pristup i prijavu kvarova.
              </Header.Subheader>

              <CustomTextInput name="email" placeholder="Email" />
              <CustomTextInput
                name="password"
                placeholder="Lozinka"
                type="password"
              />

              <ErrorMessage
                name="error"
                render={() => (
                  <Label
                    basic
                    color="red"
                    content={errors.error as any}
                    style={{ marginTop: "0.5rem" }}
                  />
                )}
              />

              <Button
                type="submit"
                fluid
                loading={isSubmitting}
                disabled={!dirty || isSubmitting}
                style={{
                  backgroundColor: colors.accent,
                  color: "#0b0f14",
                  fontWeight: 700,
                  marginTop: "0.75rem",
                }}
                content="Prijavi se"
                icon="sign-in"
              />
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
});
