import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
  MinLength,
  MaxLength,
  Min,
  Max,
  IsEnum,
} from 'class-validator';
import { ListingStatus } from '@prisma/client';

export class CreateListingDto {
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title: string;

  @IsString()
  @MinLength(20)
  @MaxLength(2000)
  description: string;

  @IsNumber()
  @Min(0.5)
  @Max(500)
  sizeM2: number;

  @IsNumber()
  @Min(100)
  priceMonth: number;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  address: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city: string;

  @IsString()
  @MinLength(4)
  @MaxLength(10)
  postalCode: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  photos?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  features?: string[];

  @IsEnum(ListingStatus)
  @IsOptional()
  status?: ListingStatus;
}
