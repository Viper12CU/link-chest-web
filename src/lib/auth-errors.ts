type AuthErrorLike = {
  code?: string | null;
  message?: string | null;
  status?: number | null;
};

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo electrónico antes de continuar.",
  user_already_exists: "Ese correo ya está registrado. Intenta iniciar sesión.",
  email_exists: "Ese correo ya está registrado. Intenta iniciar sesión.",
  email_address_invalid: "El correo electrónico no es válido.",
  weak_password: "La contraseña es demasiado débil.",
  over_email_send_rate_limit:
    "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
  over_request_rate_limit:
    "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
  password_reauthentication_failed: "La contraseña actual no es correcta.",
  invalid_password: "La contraseña actual no es correcta.",
  same_password: "La nueva contraseña debe ser distinta de la actual.",
  session_not_found: "Tu sesión expiró. Inicia sesión de nuevo.",
  session_missing: "Tu sesión expiró. Inicia sesión de nuevo.",
  provider_disabled: "Ese método de acceso no está disponible.",
  access_denied: "No autorizado para realizar esta acción.",
  signup_disabled: "El registro está deshabilitado en este momento.",
  email_provider_disabled:
    "El acceso con correo y contraseña no está disponible.",
  validation_failed: "Revisa los datos e inténtalo de nuevo.",
};

export function authErrorMessage(error: AuthErrorLike | null | undefined): string {
  if (!error) return "No pudimos completar la operación. Inténtalo de nuevo.";
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];

  if (error.status === 429) {
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  }
  if (error.status === 400 && error.message?.toLowerCase().includes("password")) {
    return "La contraseña no cumple los requisitos mínimos.";
  }

  return "No pudimos completar la operación. Inténtalo de nuevo.";
}
