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

    if (
        typeof user_email !== 'string' ||
        !user_email.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        return res.status(400).json({
            message: 'Tous les champs sont obligatoires.',
        });
    }

    const result = await authService.login({ user_email, password });

    res.cookie('token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000,
        path: '/',
    });

    return res.status(200).json({
        message: 'Connexion réussie.',
        member: result.member,
    });
}