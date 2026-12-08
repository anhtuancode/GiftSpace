import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { AuthProvider, OrderStatus } from '@prisma/client';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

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
                phone: true,
                role: true,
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


    async delete(targetUserId: string, currentUserId?: string) {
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

    async update(userId: string, updateUserDto: UpdateUserDto) {
        // 1. Kiểm tra user có tồn tại hay không
        const existingUser = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!existingUser) {
            throw new NotFoundException(`Không tìm thấy người dùng với ID: ${userId}`);
        }

        const { email, phone, password, ...rest } = updateUserDto;

        // 2. Nếu có đổi email hoặc phone, kiểm tra xem có bị trùng với người khác không
        if (email || phone) {
            const conflictUser = await this.prisma.user.findFirst({
                where: {
                    AND: [
                        { id: { not: userId } },
                        {
                            OR: [
                                ...(email ? [{ email }] : []),
                                ...(phone ? [{ phone }] : []),
                            ],
                        },
                    ],
                },
            });

            if (conflictUser) {
                throw new ConflictException('Email hoặc số điện thoại đã được sử dụng bởi tài khoản khác');
            }
        }

        // 3. Nếu có cập nhật mật khẩu thì tiến hành mã hóa
        let hashedPassword = existingUser.password;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            hashedPassword = await bcrypt.hash(password, salt);
        }

        // 4. Cập nhật vào database dựa trên đúng các trường của model User
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                ...rest,
                ...(email && { email }),
                ...(phone && { phone }),
                ...(password && { password: hashedPassword }),
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                avatar: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }
    
    async updateProfile(userId: string, dto: UpdateProfileDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!existingUser) {
            throw new NotFoundException(`Không tìm thấy người dùng với ID: ${userId}`);
        }

        const { name, phone, avatar, currentPassword, password } = dto;

        // Kiểm tra trùng số điện thoại với tài khoản khác
        if (phone) {
            const conflictUser = await this.prisma.user.findFirst({
                where: {
                    AND: [
                        { id: { not: userId } },
                        { phone },
                    ],
                },
            });

            if (conflictUser) {
                throw new ConflictException('Số điện thoại đã được sử dụng bởi tài khoản khác');
            }
        }

        // Xác thực mật khẩu cũ khi đổi mật khẩu
        let hashedPassword: string | undefined;
        if (password) {
            if (existingUser.password) {
                if (!currentPassword) {
                    throw new BadRequestException('Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu');
                }
                const isPasswordValid = await bcrypt.compare(currentPassword, existingUser.password);
                if (!isPasswordValid) {
                    throw new BadRequestException('Mật khẩu hiện tại không chính xác');
                }
            }
            const salt = await bcrypt.genSalt(10);
            hashedPassword = await bcrypt.hash(password, salt);
        }

        // Chỉ cập nhật tường minh các trường an toàn (tuyệt đối không có role/email)
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(avatar !== undefined && { avatar }),
                ...(hashedPassword && { password: hashedPassword }),
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                avatar: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    async getMe(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                avatar: true,
                role: true,
                provider: true,
                createdAt: true,
            },
        });
        if (!user) throw new NotFoundException('Không tìm thấy tài khoản');
        return user;
    }

    // 2. Thống kê 3 thẻ đếm Profile (/users/me/stats)
    async getStats(userId: string) {
        const [purchasedCount, viewedCount, savedCount] = await Promise.all([
            this.prisma.order.count({
                where: {
                    userId,
                    status: {
                        in: [
                            OrderStatus.CONTACTED,
                            OrderStatus.IN_PROGRESS,
                            OrderStatus.COMPLETED,
                        ],
                    },
                },
            }),
            this.prisma.assetView.count({
                where: { userId },
            }),
            this.prisma.savedAsset.count({
                where: { userId },
            }),
        ]);

        return { purchasedCount, viewedCount, savedCount };
    }
}