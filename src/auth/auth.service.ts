import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from "bcryptjs";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // REGISTER
  async register(email: string, password: string, name?: string) {
    const hashed = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashed,
        name,
      },
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }

  // LOGIN
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const payload = { sub: user.id, email: user.email };

    const accessToken = this.jwt.sign(payload, {
      secret: this.configService.get<string>('JWT_PASSWORD'),
      expiresIn: '24h',
    });

    return {
      access_token: accessToken,
    };
  }

  // GET USER DETAILS
    async getProfileById(userId: number) {
        return this.prisma.user.findUnique({
            where: { id: userId },
            select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
            },
        });
    }
}
