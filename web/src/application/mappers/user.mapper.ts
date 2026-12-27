import { AuthSession } from "../../domain/entities/auth.entity";
import { User } from "../../domain/entities/user.entity";
import { AuthResponseDto, UserResponseDto } from "../dto/auth.dto";

export class UserMapper {
  static toDomain(dto: UserResponseDto): User {
    return {
      id: dto.id,
      email: dto.email ?? null,
      username: dto.username ?? null,
      displayName: dto.displayName,
      avatarUrl: dto.avatarUrl ?? null,
      isEmailVerified: Boolean(dto.isEmailVerified),
      emailVerifiedAt: dto.emailVerifiedAt ?? null,
      createdAt: dto.createdAt ?? new Date().toISOString(),
    };
  }

  static toAuthSession(dto: AuthResponseDto): AuthSession {
    const accessToken = dto.accessToken ?? dto.tokens?.accessToken ?? "";
    const refreshToken = dto.refreshToken ?? dto.tokens?.refreshToken;
    const expiresIn = dto.expiresIn ?? dto.tokens?.expiresIn;

    return {
      user: this.toDomain(dto.user),
      tokens: {
        accessToken,
        refreshToken,
        expiresIn,
      },
    };
  }
}
