import { IsString, IsDate, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookingDto {
  @IsString()
  listingId: string;

  @Type(() => Date)
  @IsDate()
  startDate: Date;

  @IsNumber()
  @Min(1)
  @Max(24)
  months: number;
}
