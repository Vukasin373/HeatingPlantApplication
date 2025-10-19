import { ErrorMessage, Form, Formik } from "formik";
import { Button, Header, Icon } from "semantic-ui-react";
import * as Yup from "yup";
import CustomTextInput from "../tickets/forms/CustomTextInput";
import ValidationError from "../errors/ValidationError";
import { useStore } from "../../app/stores/store";
import { observer } from "mobx-react-lite";
import React from "react";

type RegisterFormProps = {
  open?: boolean;           
  onClose?: () => void;      
};

export default observer(function RegisterForm({ open, onClose }: RegisterFormProps) {
  const { accountStore } = useStore();

  const [internalOpen, setInternalOpen] = React.useState(open ?? true);
  React.useEffect(() => {
    if (typeof open === "boolean") setInternalOpen(open);
  }, [open]);

  const isOpen = typeof open === "boolean" ? open : internalOpen;
  const handleClose = () => (onClose ? onClose() : setInternalOpen(false));
  if (!isOpen) return null;

  const colors = {
    overlay: "rgba(0,0,0,0.6)",
    bgDark: "#0f141a",
    textMuted: "#c7ced6",
    accent: "#ff6b3d",
  };

  const validationSchema = Yup.object({
    username: Yup.string()
      .required("Obavezno polje")
      .matches(/^[a-zA-Z0-9]+$/, "Korisničko ime nije validno"),
    email: Yup.string().required("Obavezno polje").email("Email nije validan"),
    password: Yup.string().required("Obavezno polje"),
  });

  return (
    <div
      className="register-form-overlay-wrapper"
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
      <style>{`
        .register-form-overlay-wrapper .ui.modal {
          background: transparent !important;
          box-shadow: none !important;
        }
        .register-form-overlay-wrapper .ui.modal > .content,
        .register-form-overlay-wrapper .ui.modal > .actions {
          background: transparent !important;
          border: none !important;
          padding: 0 !important;
          box-shadow: none !important;
        }
        .register-form-overlay-wrapper .ui.modal > i.close.icon {
          display: none !important;
        }
      `}</style>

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
          initialValues={{ username: "", email: "", password: "", error: null as any }}
          validationSchema={validationSchema}
          onSubmit={(values, { setErrors }) =>
            accountStore.register(values).catch((error) => setErrors({ error }))
          }
        >
          {({ handleSubmit, isSubmitting, errors, isValid, dirty }) => (
            <Form className="ui form error" onSubmit={handleSubmit}>
              <Header
                as="h2"
                inverted
                textAlign="center"
                style={{ marginBottom: "0.25rem" }}
              >
                <Icon name="fire" style={{ color: colors.accent, marginRight: "0.35rem" }} />
                Registruj se
              </Header>
              <Header.Subheader
                style={{ textAlign: "center", color: colors.textMuted, marginBottom: "1.25rem" }}
              >
                Kreiraj nalog i počni da prijavljuješ kvarove u par koraka.
              </Header.Subheader>

              <CustomTextInput name="username" placeholder="Korisničko ime" />
              <CustomTextInput name="email" placeholder="Email" />
              <CustomTextInput name="password" placeholder="Lozinka" type="password" />

              <ErrorMessage name="error" render={() => <ValidationError errors={errors.error} />} />

              <Button
                type="submit"
                fluid
                loading={isSubmitting}
                disabled={!isValid || !dirty || isSubmitting}
                style={{
                  backgroundColor: colors.accent,
                  color: "#0b0f14",
                  fontWeight: 700,
                  marginTop: "0.5rem",
                }}
                content="Registruj se"
                icon="signup"
              />
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
});
