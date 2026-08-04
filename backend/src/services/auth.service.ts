import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { prisma } from '../server';
import { AppError, UnauthorizedError, ValidationError } from '../utils/errors';
import logger from '../utils/logger';

interface RegisterCustomerData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  preferences?: any;
}

interface RegisterBusinessData extends RegisterCustomerData {
  businessInfo: {
    name: string;
    category: string;
    address: string;
    city: string;
    state?: string;
    country: string;
    postalCode?: string;
    phone: string;
    cuisineTypes: string[];
    seatingCapacity: number;
    priceRange?: string;
  };
}

interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET!;
  private readonly JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
  private readonly JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  async registerCustomer(data: RegisterCustomerData) {
    const { email, password, firstName, lastName, phone, preferences } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ValidationError('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: UserRole.CUSTOMER,
        firstName,
        lastName,
        phone,
        preferences: preferences || {},
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user);

    logger.info(`Customer registered: ${email}`);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async registerBusiness(data: RegisterBusinessData) {
    const { email, password, firstName, lastName, phone, businessInfo } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ValidationError('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate slug for business
    const slug = await this.generateUniqueSlug(businessInfo.name);

    // Create user and business in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: UserRole.BUSINESS_OWNER,
          firstName,
          lastName,
          phone,
        },
      });

      // Create business
      const business = await tx.business.create({
        data: {
          ownerId: user.id,
          name: businessInfo.name,
          slug,
          category: businessInfo.category,
          address: businessInfo.address,
          city: businessInfo.city,
          state: businessInfo.state,
          country: businessInfo.country,
          postalCode: businessInfo.postalCode,
          phone: businessInfo.phone,
          cuisineTypes: businessInfo.cuisineTypes,
          seatingCapacity: businessInfo.seatingCapacity,
          priceRange: businessInfo.priceRange,
          latitude: 0, // Will be updated via geocoding
          longitude: 0,
          businessHours: this.getDefaultBusinessHours(),
        },
      });

      return { user, business };
    });

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(result.user);

    logger.info(`Business owner registered: ${email}, Business: ${businessInfo.name}`);

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
      },
      business: result.business,
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginData) {
    const { email, password } = data;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        businesses: {
          where: { deletedAt: null },
          select: {
            id: true,
            name: true,
            slug: true,
            verified: true,
            status: true,
          },
        },
      },
    });

    if (!user || user.deletedAt) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user);

    logger.info(`User logged in: ${email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        businesses: user.businesses,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(refreshToken: string) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, this.JWT_REFRESH_SECRET) as {
        id: string;
        tokenId: string;
      };

      // Check if token exists and is not revoked
      const tokenRecord = await prisma.refreshToken.findUnique({
        where: { id: decoded.tokenId },
        include: { user: true },
      });

      if (!tokenRecord || tokenRecord.revoked || tokenRecord.expiresAt < new Date()) {
        throw new UnauthorizedError('Invalid or expired refresh token');
      }

      // Revoke old refresh token
      await prisma.refreshToken.update({
        where: { id: tokenRecord.id },
        data: { revoked: true, revokedAt: new Date() },
      });

      // Generate new tokens
      const tokens = await this.generateTokens(tokenRecord.user);

      return tokens;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedError('Invalid refresh token');
      }
      throw error;
    }
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, this.JWT_REFRESH_SECRET) as {
          tokenId: string;
        };

        await prisma.refreshToken.update({
          where: { id: decoded.tokenId },
          data: { revoked: true, revokedAt: new Date() },
        });
      } catch (error) {
        // Token might be invalid, continue with logout
      }
    }

    // Revoke all refresh tokens for the user (optional, for logout from all devices)
    // await prisma.refreshToken.updateMany({
    //   where: { userId, revoked: false },
    //   data: { revoked: true, revokedAt: new Date() },
    // });

    logger.info(`User logged out: ${userId}`);
  }

  private async generateTokens(user: { id: string; email: string; role: UserRole }) {
    // Generate access token
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN }
    );

    // Create refresh token record
    const refreshTokenRecord = await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: '', // Will be updated
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Generate refresh token with tokenId
    const refreshToken = jwt.sign(
      { id: user.id, tokenId: refreshTokenRecord.id },
      this.JWT_REFRESH_SECRET,
      { expiresIn: this.JWT_REFRESH_EXPIRES_IN }
    );

    // Update refresh token record with actual token
    await prisma.refreshToken.update({
      where: { id: refreshTokenRecord.id },
      data: { token: refreshToken },
    });

    return { accessToken, refreshToken };
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const slug = require('slug');
    let baseSlug = slug(name, { lower: true });
    let uniqueSlug = baseSlug;
    let counter = 1;

    while (await prisma.business.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    return uniqueSlug;
  }

  private getDefaultBusinessHours() {
    return {
      monday: { open: '09:00', close: '22:00', closed: false },
      tuesday: { open: '09:00', close: '22:00', closed: false },
      wednesday: { open: '09:00', close: '22:00', closed: false },
      thursday: { open: '09:00', close: '22:00', closed: false },
      friday: { open: '09:00', close: '23:00', closed: false },
      saturday: { open: '10:00', close: '23:00', closed: false },
      sunday: { open: '10:00', close: '21:00', closed: false },
    };
  }
}

export default new AuthService();
