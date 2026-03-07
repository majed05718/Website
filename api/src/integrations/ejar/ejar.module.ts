import { Module } from '@nestjs/common';
import { EjarService } from './ejar.service';
import { EjarController } from './ejar.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    controllers: [EjarController],
    providers: [EjarService],
    exports: [EjarService],
})
export class EjarModule { }
