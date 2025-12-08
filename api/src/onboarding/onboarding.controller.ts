import { BadRequestException, Body, Controller, Get, Post, Query, Req, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OnboardingService } from './onboarding.service';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/roles.decorator';

/**
 * Onboarding Controller
 * 
 * Handles office registration and setup
 * - Office creation is public (new user signup)
 * - Complete setup requires SystemAdmin role
 */
@ApiTags('Onboarding')
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboarding: OnboardingService) { }

  /**
   * Create new office - PUBLIC endpoint for registration
   */
  @Public()
  @Post('office')
  async createOffice(@Body() body: { office_name: string; manager_name: string; manager_phone: string; manager_email?: string }) {
    return this.onboarding.createOffice(body);
  }

  /**
   * Verify office code availability - PUBLIC for registration flow
   */
  @Public()
  @Get('verify-code')
  async verify(@Query('office_code') officeCode: string) {
    if (!officeCode) throw new BadRequestException('office_code مفقود');
    const res = await this.onboarding.verifyCodeAvailable(officeCode);
    return res;
  }

  /**
   * List all registration requests - System Admin only
   */
  @Roles('system_admin')
  @Get('requests')
  async listRequests(@Query('status') status?: 'pending' | 'completed') {
    return this.onboarding.listRequests(status);
  }

  /**
   * Approve registration request - System Admin only
   */
  @Roles('system_admin')
  @Post('approve/:id')
  async approveRequest(@Param('id') id: string, @Req() req: any) {
    const adminId = req.user.id;
    return this.onboarding.approveRequest(id, adminId);
  }

  /**
   * Reject registration request - System Admin only
   */
  @Roles('system_admin')
  @Post('reject/:id')
  async rejectRequest(@Param('id') id: string, @Body() body: { reason: string }) {
    return this.onboarding.rejectRequest(id, body.reason);
  }

  /**
   * Complete office setup - Requires SystemAdmin
   */
  @Roles('system_admin')
  @Post('complete')
  async complete(@Body() body: { office_id: string; whatsapp_config?: any; subscription_plan?: string }) {
    return this.onboarding.complete(body);
  }
}
