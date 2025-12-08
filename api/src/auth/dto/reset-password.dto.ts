import { IsEmail, IsNotEmpty, Matches } from 'class-validator';

export class ResetPasswordDto {
    @IsNotEmpty({ message: 'البريد الإلكتروني مطلوب' })
    @IsEmail({}, { message: 'البريد الإلكتروني غير صحيح' })
    email: string;

    @IsNotEmpty({ message: 'رمز إعادة التعيين مطلوب' })
    resetToken: string;

    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
        {
            message: 'كلمة المرور يجب أن تحتوي على 12 حرفاً على الأقل، حرف كبير، حرف صغير، رقم، ورمز خاص (@$!%*?&)',
        },
    )
    @IsNotEmpty({ message: 'كلمة المرور الجديدة مطلوبة' })
    newPassword: string;
}
