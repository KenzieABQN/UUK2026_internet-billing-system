import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BcryptService } from '../bcrypt/bcrypt.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bcrypt: BcryptService,
    private readonly jwt: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { name, email, password } = registerDto;

    // check duplicate email
    const duplicateEmail = await this.prisma.user.findFirst({
      where: { email },
    });
    if (duplicateEmail) {
      throw new ConflictException(`This email is already registered`);
    }

    // hash password
    const hashedPassword = await this.bcrypt.hash(registerDto.password);

    // register the user
    await this.prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    return {
      message: 'New user registered succesfully!',
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.prisma.user.findFirst({ where: { email } });

    // check for user existence
    if (!user) {
      throw new NotFoundException(`Invalid email or password!`);
    }
    // compare password with hashedpassword
    const matchPassword = await this.bcrypt.compare(password, user.password);

    // check if password doesn't match
    if (!matchPassword) {
      throw new UnauthorizedException(`Invalid credentials!`);
    }
    // generate token
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const token = await this.jwt.sign(payload);

    return {
      message: `Login succesful!`,
      data: token,
      role: user.role,
    };
  }
}
