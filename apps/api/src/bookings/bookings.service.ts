import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingStatus, ListingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  private readonly PLATFORM_FEE_PERCENT = 15;

  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: dto.listingId },
      include: { user: true },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    if (listing.status !== ListingStatus.ACTIVE) {
      throw new BadRequestException('Listing is not available for booking');
    }

    if (listing.userId === userId) {
      throw new BadRequestException('You cannot book your own listing');
    }

    const startDate = new Date(dto.startDate);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + dto.months);

    const overlappingBookings = await this.prisma.booking.count({
      where: {
        listingId: dto.listingId,
        status: {
          in: [BookingStatus.CONFIRMED, BookingStatus.ACTIVE],
        },
        OR: [
          {
            AND: [
              { startDate: { lte: startDate } },
              { endDate: { gte: startDate } },
            ],
          },
          {
            AND: [{ startDate: { lte: endDate } }, { endDate: { gte: endDate } }],
          },
          {
            AND: [
              { startDate: { gte: startDate } },
              { endDate: { lte: endDate } },
            ],
          },
        ],
      },
    });

    if (overlappingBookings > 0) {
      throw new BadRequestException(
        'Listing is already booked for the selected period',
      );
    }

    const monthlyPrice = listing.priceMonth;
    const totalAmount = monthlyPrice * dto.months;
    const platformFee = Math.round(totalAmount * (this.PLATFORM_FEE_PERCENT / 100));

    const booking = await this.prisma.booking.create({
      data: {
        listingId: dto.listingId,
        renterId: userId,
        hostId: listing.userId,
        startDate,
        endDate,
        months: dto.months,
        monthlyPrice,
        platformFee,
        totalAmount,
        status: BookingStatus.PENDING,
      },
      include: {
        listing: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        renter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        host: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return booking;
  }

  async findAll(userId: string, type: 'renter' | 'host') {
    const where =
      type === 'renter' ? { renterId: userId } : { hostId: userId };

    return this.prisma.booking.findMany({
      where,
      include: {
        listing: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
        renter: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        host: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        listing: true,
        renter: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        host: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        reviews: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.renterId !== userId && booking.hostId !== userId) {
      throw new ForbiddenException('You do not have access to this booking');
    }

    return booking;
  }

  async update(id: string, userId: string, dto: UpdateBookingDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (dto.status === BookingStatus.CONFIRMED && booking.hostId !== userId) {
      throw new ForbiddenException('Only the host can confirm bookings');
    }

    if (dto.status === BookingStatus.CANCELLED) {
      if (booking.renterId !== userId && booking.hostId !== userId) {
        throw new ForbiddenException('You cannot cancel this booking');
      }
    }

    return this.prisma.booking.update({
      where: { id },
      data: dto,
      include: {
        listing: true,
        renter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        host: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async cancel(id: string, userId: string) {
    const booking = await this.findOne(id, userId);

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.CONFIRMED
    ) {
      throw new BadRequestException('Cannot cancel this booking');
    }

    return this.update(id, userId, { status: BookingStatus.CANCELLED });
  }
}
