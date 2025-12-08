import { IsNotEmpty, Matches } from 'class-validator';

export class ChangePasswordDto {
    @IsNotEmpty({ message: 'كلمة المرور الحالية مطلوبة' })
    currentPassword: string;

    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
        {
            message: 'كلمة المرور الجديدة يجب أن تحتوي على 12 حرفاً على الأقل، حرف كبير، حرف صغير، رقم، ورمز خاص (@$!%*?&)',
        },
    )
    @IsNotEmpty({ message: 'كلمة المرور الجديدة مطلوبة' })
    newPassword: string;
}
