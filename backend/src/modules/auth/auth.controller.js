import { createMember, findMemberByEmail } from "./auth.repository.js";
import bcrypt from "bcrypt";

export async function register(req, res) {
  const { first_name, last_name, user_email, password, confirm_password } =
    req.body;

  const missingField =
    !first_name?.trim() ||
    !last_name?.trim() ||
    !user_email?.trim() ||
    !password ||
    !confirm_password;

  if (missingField) {
    return res.status(400).json({
      message: "Tous les champs sont obligatoires.",
    });
  }

  const normalizedEmail = user_email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({
      message: "Adresse e-mail invalide.",
    });
  }

  if (password !== confirm_password) {
    return res.status(400).json({
      message: "Les mots de passe ne sont pas identiques.",
    });
  }

  try {
    const existingMember = await findMemberByEmail(normalizedEmail);

    if (existingMember) {
      return res.status(409).json({
        message: "Cette adresse e-mail est déjà utilisée.",
      });
    }
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const createdMember = await createMember({
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      user_email: normalizedEmail,
      password_hash: passwordHash,
    });
    return res.status(201).json({
      message: "Compte créé avec succès.",
      member: {
        user_id: createdMember.user_id,
        first_name: createdMember.first_name,
        last_name: createdMember.last_name,
        user_email: createdMember.user_email,
        user_role: createdMember.user_role,
        user_created_at: createdMember.user_created_at,
      },
    });
  } catch (error) {
    console.error('Erreur inscription :', error.message);

    return res.status(500).json({
      message: "Une erreur est survenue. Veuillez réessayer plus tard.",
    });
  }
}
