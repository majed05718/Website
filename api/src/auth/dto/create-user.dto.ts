import { IsEmail, IsNotEmpty, IsString, MinLength, Matches, IsOptional } from 'class-validator';

export class CreateUserDto {
    @IsNotEmpty({ message: 'اسم المستخدم مطلوب' })
    @IsString({ message: 'الاسم يجب أن يكون نصاً' })
    name: string;

    @IsNotEmpty({ message: 'البريد الإلكتروني مطلوب' })
    @IsEmail({}, { message: 'البريد الإلكتروني غير صحيح' })
    email: string;

    @Matches(/^(\+?9665\d{8}|05\d{8}|5\d{8})$/, {
        message: 'رقم الجوال يجب أن يكون بالصيغة السعودية الصحيحة',
    })
    @IsNotEmpty({ message: 'رقم الجوال مطلوب' })
    phone: string;

    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
        {
            message: 'كلمة المرور يجب أن تحتوي على 12 حرفاً على الأقل، حرف كبير، حرف صغير، رقم، ورمز خاص (@$!%*?&)',
        },
    )
    @IsNotEmpty({ message: 'كلمة المرور مطلوبة' })
    password: string;

    @IsOptional()
    @IsString()
    role?: string;

    @IsOptional()
    @IsString()
    office_id?: string;
}
