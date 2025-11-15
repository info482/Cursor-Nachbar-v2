import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { QueryListingsDto } from './dto/query-listings.dto';
import { ListingStatus } from '@prisma/client';

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateListingDto) {
    const data: any = {
      title: dto.title,
      description: dto.description,
      sizeM2: dto.sizeM2,
      priceMonth: dto.priceMonth,
      address: dto.address,
      city: dto.city,
      postalCode: dto.postalCode,
      country: dto.country || 'DE',
      status: dto.status || ListingStatus.DRAFT,
      user: {
        connect: { id: userId },
      },
    };

    if (dto.lat !== undefined) data.lat = dto.lat;
    if (dto.lng !== undefined) data.lng = dto.lng;
    if (dto.photos && dto.photos.length > 0) data.photos = dto.photos;
    if (dto.features && dto.features.length > 0) data.features = dto.features;

    return this.prisma.listing.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async findAll(query: QueryListingsDto) {
    const {
      search,
      city,
      lat,
      lng,
      radiusKm,
      minPrice,
      maxPrice,
      minSize,
      maxSize,
      status,
      page = 1,
      limit = 20,
    } = query;

    const skip = (page - 1) * limit;

    const where: any = {
      status: status || ListingStatus.ACTIVE,
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (minPrice || maxPrice) {
      where.priceMonth = {};
      if (minPrice) where.priceMonth.gte = minPrice;
      if (maxPrice) where.priceMonth.lte = maxPrice;
    }

    if (minSize || maxSize) {
      where.sizeM2 = {};
      if (minSize) where.sizeM2.gte = minSize;
      if (maxSize) where.sizeM2.lte = maxSize;
    }

    if (lat && lng && radiusKm) {
      const latDelta = radiusKm / 111;
      const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

      where.lat = { gte: lat - latDelta, lte: lat + latDelta };
      where.lng = { gte: lng - lngDelta, lte: lng + lngDelta };
    }

    const [listings, total] = await Promise.all([
      this.prisma.listing.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              bookings: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      data: listings,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            createdAt: true,
          },
        },
        bookings: {
          where: {
            status: {
              in: ['CONFIRMED', 'ACTIVE'],
            },
          },
          select: {
            id: true,
            startDate: true,
            endDate: true,
            status: true,
          },
        },
      },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    return listing;
  }

  async findByUser(userId: string) {
    return this.prisma.listing.findMany({
      where: { userId },
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateListingDto) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    if (listing.userId !== userId) {
      throw new ForbiddenException('You can only update your own listings');
    }

    if (dto.status && dto.status !== listing.status) {
      const activeBookings = await this.prisma.booking.count({
        where: {
          listingId: id,
          status: {
            in: ['CONFIRMED', 'ACTIVE'],
          },
        },
      });

      if (activeBookings > 0 && dto.status === ListingStatus.INACTIVE) {
        throw new BadRequestException(
          'Cannot deactivate listing with active bookings',
        );
      }
    }

    return this.prisma.listing.update({
      where: { id },
      data: dto,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    if (listing.userId !== userId) {
      throw new ForbiddenException('You can only delete your own listings');
    }

    const activeBookings = await this.prisma.booking.count({
      where: {
        listingId: id,
        status: {
          in: ['CONFIRMED', 'ACTIVE'],
        },
      },
    });

    if (activeBookings > 0) {
      throw new BadRequestException(
        'Cannot delete listing with active bookings',
      );
    }

    await this.prisma.listing.delete({
      where: { id },
    });

    return { message: 'Listing deleted successfully' };
  }
}
