const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])[\s\S]+$/;

export function validateRegister(body = {}) {
  const value = {};
  const errors = {};

  for (const [field, max] of [
    ["first_name", 100],
    ["last_name", 100],
  ]) {
    const raw = body[field];

    if (typeof raw !== "string" || raw.trim() === "") {
      errors[field] = "Champ obligatoire et doit être un texte.";
    } else if (raw.trim().length > max) {
      errors[field] = `${max} caractères maximum.`;
    } else {
      value[field] = raw.trim();
    }
  }

  const rawEmail = body.user_email;

  if (typeof rawEmail !== "string" || rawEmail.trim() === "") {
    errors.user_email = "Champ obligatoire et doit être un texte.";
  } else {
    const email = rawEmail.trim().toLowerCase();

    if (email.length > 254) {
      errors.user_email = "254 caractères maximum.";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.user_email = "Adresse e-mail invalide.";
    } else {
      value.user_email = email;
    }
  }

  const { password, confirm_password } = body;

  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Champ obligatoire et doit être un texte.";
  } else if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    errors.password = "72 octets maximum pour ce mot de passe.";
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = "12 caractères minimum.";
  } else if (!PASSWORD_REGEX.test(password)) {
    errors.password =
      "Le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un caractère spécial.";
  } else {
    value.password = password;
  }

  if (typeof confirm_password !== "string" || confirm_password.length === 0) {
    errors.confirm_password = "Champ obligatoire et doit être un texte.";
  } else if (typeof password === "string" && password !== confirm_password) {
    errors.confirm_password = "Les mots de passe ne sont pas identiques.";
  } else {
    value.confirm_password = confirm_password;
  }
  return {
    value,
    errors: Object.keys(errors).length > 0 ? errors : null,
  };
}
export function validateLogin(body = {}) {
  const value = {};
  const errors = {};

  const rawEmail = body.user_email;

  if (typeof rawEmail !== "string" || rawEmail.trim() === "") {
    errors.user_email = "Champ obligatoire et doit être un texte.";
  } else {
    const email = rawEmail.trim().toLowerCase();

    if (email.length > 254) {
      errors.user_email = "254 caractères maximum.";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.user_email = "Adresse e-mail invalide.";
    } else {
      value.user_email = email;
    }
  }

  const { password } = body;

  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Champ obligatoire et doit être un texte.";
  } else {
    value.password = password;
  }

  return {
    value,
    errors: Object.keys(errors).length > 0 ? errors : null,
  };
}
