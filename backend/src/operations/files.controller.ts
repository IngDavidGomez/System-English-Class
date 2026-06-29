import { BadRequestException, Controller, Get, NotFoundException, Param, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { existsSync } from 'fs';
import { diskStorage } from 'multer';
import { basename, extname, join, resolve } from 'path';
import { randomUUID } from 'crypto';
import { RoleName } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';

const allowedMimeTypes = new Set([
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'video/mp4', 'video/webm',
]);

@ApiTags('files') @ApiBearerAuth() @Controller('files')
export class FilesController {
  constructor(private readonly config: ConfigService) {}
  @Roles(RoleName.ADMIN, RoleName.TEACHER, RoleName.STUDENT)
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({ destination: process.env.UPLOAD_DIR ?? 'uploads', filename: (_req, file, callback) => callback(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`) }),
    limits: { fileSize: Number(process.env.UPLOAD_MAX_SIZE ?? 104_857_600) },
    fileFilter: (_req, file, callback) => callback(allowedMimeTypes.has(file.mimetype) ? null : new BadRequestException('Unsupported file type'), allowedMimeTypes.has(file.mimetype)),
  }))
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('A file is required');
    return { url: `/api/files/${file.filename}`, originalName: file.originalname, mimeType: file.mimetype, size: file.size };
  }

  @Get(':filename')
  download(@Param('filename') input: string, @Res() response: Response) {
    const filename = basename(input);
    if (filename !== input) throw new BadRequestException('Invalid filename');
    const root = resolve(this.config.get('UPLOAD_DIR', 'uploads'));
    const filePath = join(root, filename);
    if (!existsSync(filePath)) throw new NotFoundException();
    return response.sendFile(filePath);
  }
}
