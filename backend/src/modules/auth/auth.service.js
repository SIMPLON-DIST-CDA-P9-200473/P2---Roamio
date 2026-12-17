import bcrypt from 'bcrypt';
import * as authRepository from './auth.repository.js';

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