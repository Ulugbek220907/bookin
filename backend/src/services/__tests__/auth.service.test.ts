import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import authService from '../auth.service';
import { prisma } from '../../server';
import bcrypt from 'bcryptjs';

// Mock Prisma
jest.mock('../../server', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    business: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

// Mock bcryptjs
jest.mock('bcryptjs');

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerCustomer', () => {
    it('should successfully register a new customer', async () => {
      const mockUserData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      const mockHashedPassword = 'hashedpassword123';
      const mockUser = {
        id: 'user-123',
        email: mockUserData.email,
        role: 'CUSTOMER',
        firstName: mockUserData.firstName,
        lastName: mockUserData.lastName,
        phone: mockUserData.phone,
        createdAt: new Date(),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue(mockHashedPassword);
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);
      (prisma.refreshToken.create as jest.Mock).mockResolvedValue({
        id: 'token-123',
        userId: mockUser.id,
        token: '',
        expiresAt: new Date(),
      });

      const result = await authService.registerCustomer(mockUserData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe(mockUserData.email);
    });

    it('should throw error if email already exists', async () => {
      const mockUserData = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 'existing-user' });

      await expect(authService.registerCustomer(mockUserData)).rejects.toThrow(
        'Email already registered'
      );
    });
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const mockLoginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = {
        id: 'user-123',
        email: mockLoginData.email,
        passwordHash: 'hashedpassword',
        role: 'CUSTOMER',
        firstName: 'John',
        lastName: 'Doe',
        deletedAt: null,
        businesses: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (prisma.user.update as jest.Mock).mockResolvedValue(mockUser);
      (prisma.refreshToken.create as jest.Mock).mockResolvedValue({
        id: 'token-123',
        userId: mockUser.id,
        token: '',
        expiresAt: new Date(),
      });

      const result = await authService.login(mockLoginData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw error with invalid password', async () => {
      const mockLoginData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const mockUser = {
        id: 'user-123',
        email: mockLoginData.email,
        passwordHash: 'hashedpassword',
        deletedAt: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(mockLoginData)).rejects.toThrow('Invalid credentials');
    });
  });
});
