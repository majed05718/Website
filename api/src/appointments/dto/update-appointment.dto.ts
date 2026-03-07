import { PartialType } from '@nestjs/swagger';
import { CreateAppointmentDtoNew } from './create-appointment.dto';

export class UpdateAppointmentDto extends PartialType(CreateAppointmentDtoNew) { }
