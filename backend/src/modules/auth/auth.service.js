import bcrypt from "bcrypt";
import * as authRepository from "./auth.repository.js";
import jwt from "jsonwebtoken";
import { invalidCredentials } from "../../utils/AppError.js";
import { AppError } from "../../utils/AppError.js";

export async function register(memberData) {
  const existingMember = await authRepository.findMemberByEmail(
    memberData.user_email,
  );

  if (existingMember) {
    throw new AppError(
      409,
      "CONFLICT",
      "Cette adresse e-mail est déjà utilisée.",
    );
  }

  const password_hash = await bcrypt.hash(memberData.password, 12);

  return authRepository.createMember({
    first_name: memberData.first_name,
    last_name: memberData.last_name,
    user_email: memberData.user_email,
    password_hash,
  });
}
export async function login({ user_email, password }) {
  const normalizedEmail = user_email.trim().toLowerCase();
  const member = await authRepository.findMemberForLogin(normalizedEmail);

  if (!member || member.user_is_deleted) {
    throw invalidCredentials();
  }

  const DUMMY_HASH =
    "$2b$12$12LUHH4uGIQq26bocxj1X.yhdKgotEWU6fmv9KCRCU5yQPu6AIqVy";

  const passwordMatches = await bcrypt.compare(
    password,
    member?.password_hash ?? DUMMY_HASH,
  );
  if (!member || member.user_is_deleted || !passwordMatches) {
    throw invalidCredentials();
  }

  const token = jwt.sign(
    {
        user_id: member.user_id,
        user_role: member.user_role,
    },
    process.env.JWT_SECRET,
    {
        expiresIn: '1h',
        algorithm: 'HS256',
    },
);

  return {
    token,
    member: {
      user_id: member.user_id,
      first_name: member.first_name,
      last_name: member.last_name,
      user_email: member.user_email,
      user_role: member.user_role,
    },
  };
}
