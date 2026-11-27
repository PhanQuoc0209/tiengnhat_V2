import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret && process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET environment variable is strictly required in production mode!');
    }

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req) => {
          if (req && req.cookies) {
            return req.cookies['nihongo_token'];
          }
          return null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtSecret || 'dev-only-local-sensei-jwt-secret-do-not-use-in-production',
    });
  }

  async validate(payload: { sub: string; email: string; role: string; isDemo?: boolean }) {
    if (payload.isDemo) {
      return {
        id: payload.sub || 'demo-session-user',
        email: payload.email || 'demo@nihongo.edu.vn',
        fullName: 'Học Viên Demo (Trải Nghiệm)',
        role: 'DEMO' as any,
        isDemo: true,
        isActive: true,
      };
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
    }

    return user;
  }
}
