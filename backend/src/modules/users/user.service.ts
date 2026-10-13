import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { AuthProvider } from '@prisma/client';

export interface OAuthUserPayload {
    email: string;
    name: string;
    avatar?: string;
    provider: AuthProvider;
    providerId: string;
}

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) { }

    async create(CreateUserDto: CreateUserDto) {
        const { email, name, phone, password } = CreateUserDto
        // check email, phone existed
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { phone }
                ]
            }
        })
        if (existingUser) throw new ConflictException('Email or phone already exists')

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        return this.prisma.user.create({
            data: {
                email,
                name,
                phone,
                password: hashedPassword,
            },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true,
            },
        })
    }

    async findAll() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            },
        })
    }

    async findById(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user) {
            throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
        }
        return user;
    }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async updateRefreshToken(userId: string, refreshToken: string | null) {
        return this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken },
        });
    }

    async findByIdWithRefreshToken(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                role: true,
                refreshToken: true,
            },
        });
    }

    async validateOAuthUser(payload: OAuthUserPayload) {
        const { email, name, avatar, provider, providerId } = payload;

        let user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (user) {
            if (!user.providerId || user.provider !== provider) {
                user = await this.prisma.user.update({
                    where: { id: user.id },
                    data: {
                        provider,
                        providerId,
                        avatar: user.avatar || avatar,
                    },
                });
            }
            return user;
        }

        return this.prisma.user.create({
            data: {
                email,
                name,
                avatar,
                provider,
                providerId,
                password: null,
            },
        });
    }


    async deleteUser(targetUserId: string, currentUserId?: string) {
        if (currentUserId && targetUserId === currentUserId) {
            throw new BadRequestException('Bạn không thể tự xóa tài khoản của chính mình');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: targetUserId },
        });

        if (!user) {
            throw new NotFoundException(`Không tìm thấy người dùng với ID: ${targetUserId}`);
        }

        const deletedUser = await this.prisma.user.delete({
            where: { id: targetUserId },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return deletedUser;
    }
}