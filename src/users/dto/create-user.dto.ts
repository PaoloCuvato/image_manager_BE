import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  MaxLength
} from 'class-validator';

export class CreateUserDto {

  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(72)
  password: string;

}