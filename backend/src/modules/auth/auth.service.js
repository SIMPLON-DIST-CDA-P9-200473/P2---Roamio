import bcrypt from 'bcrypt';
import * as authRepository from './auth.repository.js';
import jwt from 'jsonwebtoken';
import { invalidCredentials } from '../../utils/AppError.js';

export async function register(memberData) {
    const existingMember = await authRepository.findMemberByEmail(
        memberData.user_email,
    );

    if (existingMember) {
        const error = new Error('Cette adresse e-mail est déjà utilisée.');
        error.status = 409;
        error.code = 'CONFLICT';
        throw error;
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

    const passwordMatches = await bcrypt.compare(
        password,
        member.password_hash,
    );

    if (!passwordMatches) {
        throw invalidCredentials();
    }

    const token = jwt.sign(
        {
            user_id: member.user_id,
            user_role: member.user_role,
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' },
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
