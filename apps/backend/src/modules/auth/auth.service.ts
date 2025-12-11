import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as admin from 'firebase-admin';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { UserRole } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateFirebaseToken(idToken: string) {
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      return decodedToken;
    } catch (error) {
      throw new UnauthorizedException('Неверный Firebase токен');
    }
  }

  async register(registerDto: RegisterDto) {
    const decodedToken = await this.validateFirebaseToken(registerDto.idToken);

    // Проверяем, существует ли пользователь
    let user = await this.usersService.findByFirebaseUid(decodedToken.uid);

    if (!user) {
      // Создаем нового пользователя
      user = await this.usersService.create({
        email: decodedToken.email!,
        displayName: registerDto.displayName || decodedToken.name || 'Пользователь',
        firebaseUid: decodedToken.uid,
        photoURL: decodedToken.picture,
        role: registerDto.role || UserRole.USER,
      });
    }

    // Генерируем JWT токен
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user,
    };
  }

  async login(loginDto: LoginDto) {
    console.log('Login attempt received');
    try {
      const decodedToken = await this.validateFirebaseToken(loginDto.idToken);
      console.log('Firebase token validated:', decodedToken.uid);
      
      let user = await this.usersService.findByFirebaseUid(decodedToken.uid);
      
      // Автоматическая регистрация при первом входе
      if (!user) {
        console.log('User not found, creating new user:', decodedToken.uid);
        user = await this.usersService.create({
          email: decodedToken.email!,
          displayName: decodedToken.name || decodedToken.email!.split('@')[0],
          firebaseUid: decodedToken.uid,
          photoURL: decodedToken.picture,
          role: UserRole.USER,
        });
      }

      const accessToken = this.jwtService.sign({
        sub: user.id,
        email: user.email,
        role: user.role,
      });

      console.log('Login successful for user:', user.email);
      return {
        accessToken,
        user,
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }
}
