import {
  findMemberForLogin,
} from "./auth.repository.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { validationError } from '../../utils/AppError.js';
import { validateRegister } from './auth.validator.js';
import * as authService from './auth.service.js';

export async function register(req, res) {
    const { value, errors } = validateRegister(req.body);

    if (errors) {
        throw validationError(errors);
    }

    const createdMember = await authService.register(value);

    res.status(201).json({
        message: 'Compte créé avec succès.',
        member: createdMember,
    });
}

export async function login(req, res) {
  const { user_email, password } = req.body;

  const missingField = !user_email?.trim() || !password;

  if (missingField) {
    return res.status(400).json({
      message: "Tous les champs sont obligatoires.",
    });
  }

  const normalizedEmail = user_email.trim().toLowerCase();

  try {
    const member = await findMemberForLogin(normalizedEmail);

    if (!member || member.user_is_deleted) {
      return res.status(401).json({
        message: "E-mail ou mot de passe incorrect.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      member.password_hash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "E-mail ou mot de passe incorrect.",
      });
    }

    const token = jwt.sign(
      {
        user_id: member.user_id,
        user_role: member.user_role,
      },

      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
      path: "/",
    });
    return res.status(200).json({
      message: "Connexion réussie.",
      member: {
        user_id: member.user_id,
        first_name: member.first_name,
        last_name: member.last_name,
        user_email: member.user_email,
        user_role: member.user_role,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la connexion.");

    return res.status(500).json({
      message: "Une erreur est survenue. Veuillez réessayer plus tard.",
    });
  }
}
