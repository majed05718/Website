import { Controller, Get, Put, Body, Req, UseGuards } from '@nestjs/common';
import { UserPreferencesService } from './user-preferences.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('user-preferences')
@UseGuards(JwtAuthGuard)
export class UserPreferencesController {
    constructor(private readonly userPreferencesService: UserPreferencesService) { }

    @Get()
    async getPreferences(@Req() req: any) {
        const userId = req.user.sub || req.user.id;
        return this.userPreferencesService.getPreferences(userId);
    }

    @Put()
    async updatePreferences(@Req() req: any, @Body() body: any) {
        const userId = req.user.sub || req.user.id;
        return this.userPreferencesService.updatePreferences(userId, body);
    }
}
