import { Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DocumentController } from './document.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfluenceService } from 'src/common/confluence.service';

@Module({
  controllers: [DocumentController],
  providers: [DocumentService, PrismaService, ConfluenceService],
})
export class DocumentModule {}
