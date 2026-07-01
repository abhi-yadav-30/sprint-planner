import { userRepository } from '../repositories/user.repository.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken, generateRefreshToken, JwtPayload, verifyRefreshToken } from '../utils/jwt.js';
import { AppError } from '../middlewares/errorHandler.js';
import { RegisterInput, LoginInput } from '../validators/auth.validator.js';

export interface AuthResult {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    avatar: string | null;
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class AuthService {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const hashedPassword = await hashPassword(input.password);

    const user = await userRepository.create({
      email: input.email,
      name: input.name,
      password: hashedPassword,
      role: input.role || 'DEVELOPER',
    });

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      accessToken: token,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60 // 7 days in seconds
    };
  }

  async login(emailOrInput: string | LoginInput, password?: string): Promise<AuthResult> {
    let emailStr = '';
    let passStr = '';

    if (typeof emailOrInput === 'object') {
      emailStr = emailOrInput.email;
      passStr = emailOrInput.password;
    } else {
      emailStr = emailOrInput;
      passStr = password || '';
    }

    const user = await userRepository.findByEmail(emailStr);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isValidPassword = await comparePassword(passStr, user.password);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      accessToken: token,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60 // 7 days in seconds
    };
  }

  async getMe(userId: string) {
    const user = await userRepository.findByIdWithTeams(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new AppError('Refresh token required', 400);
    }
    try {
      const decoded = verifyRefreshToken(refreshToken);
      const payload: JwtPayload = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };
      const newAccessToken = generateToken(payload);
      const newRefreshToken = generateRefreshToken(payload);
      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: 7 * 24 * 60 * 60
      };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }
}

export const authService = new AuthService();
