import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards, UnauthorizedException, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PropertiesService } from './properties.service';
import { FilterPropertiesDto } from './dto/filter-properties.dto';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@ApiTags('Properties')
@ApiBearerAuth()
@Controller('properties')
@UseGuards(RolesGuard)
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) { }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@Req() req: any, @UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('لم يتم إرفاق ملف');
    const officeId = req?.user?.office_id || req?.user?.officeId || 'default';
    return this.propertiesService.uploadFile(file, officeId);
  }

  @Get('template')
  @Roles('system_admin', 'office_admin', 'manager', 'staff')
  async getTemplate() {
    return this.propertiesService.getTemplate();
  }

  @Get()
  @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
  async list(@Req() req: any, @Query() query: FilterPropertiesDto) {
    const officeId = req?.user?.office_id || req?.user?.officeId;
    const userRole = req?.user?.role;
    if (!officeId && userRole !== 'system_admin') throw new UnauthorizedException('يجب تسجيل الدخول للوصول إلى قائمة العقارات');
    return this.propertiesService.findAll(officeId, query);
  }

  @Get(':id')
  @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
  async getOne(@Req() req: any, @Param('id') id: string) {
    const officeId = req?.user?.office_id || req?.user?.officeId;
    if (!officeId) throw new UnauthorizedException('يجب تسجيل الدخول للوصول إلى تفاصيل العقار');
    return this.propertiesService.findOneWithImages(officeId, id);
  }

  @Post()
  @Roles('system_admin', 'office_admin', 'manager', 'staff')
  async create(@Req() req: any, @Body() dto: CreatePropertyDto) {
    const officeId = req?.user?.office_id || req?.user?.officeId;
    const userId = req?.user?.user_id || req?.user?.id;
    const created = await this.propertiesService.create(officeId, userId, dto);
    return { success: true, property: created };
  }

  @Patch(':id')
  @Roles('system_admin', 'office_admin', 'manager', 'staff')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdatePropertyDto) {
    const officeId = req?.user?.office_id || req?.user?.officeId;
    const updated = await this.propertiesService.update(officeId, id, dto);
    return { success: true, property: updated };
  }

  @Delete(':id')
  @Roles('system_admin', 'office_admin', 'manager')
  async softDelete(@Req() req: any, @Param('id') id: string) {
    const officeId = req?.user?.office_id || req?.user?.officeId;
    const res = await this.propertiesService.softDelete(officeId, id);
    return res;
  }
}
