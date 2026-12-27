import { AuthSession } from "../entities/auth.entity";
import { User } from "../entities/user.entity";

export interface LoginParams {
  identifier?: string;
  email?: string;
  password: string;
}

export interface RegisterParams {
  email: string;
  username?: string;
  password: string;
  displayName: string;
}

export interface VerifyEmailParams {
  email: string;
  otp: string;
}

export interface ResetPasswordParams {
  email: string;
  otp: string;
  newPassword: string;
}

export interface AuthRepository {
  login(params: LoginParams): Promise<AuthSession>;
  register(params: RegisterParams): Promise<AuthSession>;
  getMe(): Promise<User>;
  logout(): Promise<void>;
  verifyEmail(params: VerifyEmailParams): Promise<boolean>;
  resendVerification(email: string): Promise<boolean>;
  forgotPassword(email: string): Promise<boolean>;
  resetPassword(params: ResetPasswordParams): Promise<boolean>;
}
