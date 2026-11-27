import { Injectable, ConflictException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '@/prisma/prisma.service';
import { RegisterDto, LoginDto, ForgotPasswordDto } from './dto/auth.dto';
import { Role, JLPTCode } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (existing) {
      throw new ConflictException('Email này đã được sử dụng. Vui lòng đăng nhập.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase().trim(),
        fullName: dto.fullName.trim(),
        phone: dto.phone?.trim() || null,
        passwordHash,
        role: Role.STUDENT,
        profile: {
          create: {
            targetLevel: dto.targetLevel || JLPTCode.N5,
            currentLevel: `${dto.targetLevel || 'N5'} Sơ cấp`,
            dailyGoalMinutes: 30,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      message: 'Đăng ký tài khoản thành công',
      token,
      user: this.sanitizeUser(user),
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Sensei.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      message: 'Đăng nhập thành công',
      token,
      user: this.sanitizeUser(user),
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (!user) {
      // Don't leak if email exists or not
      return {
        message: 'Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi.',
      };
    }

    return {
      message: 'Yêu cầu đặt lại mật khẩu đã được ghi nhận. Vui lòng kiểm tra email hoặc liên hệ Sensei.',
    };
  }

  async createDemoSession() {
    const payload = {
      sub: 'demo-session-user',
      email: 'demo@nihongo.edu.vn',
      role: 'DEMO',
      isDemo: true,
    };
    // Demo session expires in 2 hours
    const token = this.jwtService.sign(payload, { expiresIn: '2h' });
    return {
      success: true,
      token,
      user: {
        id: 'demo-session-user',
        email: 'demo@nihongo.edu.vn',
        fullName: 'Học Viên Demo (Trải Nghiệm)',
        role: 'DEMO',
        isDemo: true,
      },
      message: 'Khởi tạo phiên trải nghiệm Demo thành công. Bạn có thể học thử Bài 1 và Bài 2 N5.',
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
    }

    return this.sanitizeUser(user);
  }

  private generateToken(userId: string, email: string, role: Role) {
    const payload = { sub: userId, email, role };
    return this.jwtService.sign(payload);
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }
}
