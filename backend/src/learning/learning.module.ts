import { Module } from '@nestjs/common';
import { AssignmentsController, GradesController, MaterialsController, SubmissionsController } from './learning.controller';
import { LearningService } from './learning.service';
@Module({ controllers: [MaterialsController, AssignmentsController, SubmissionsController, GradesController], providers: [LearningService] })
export class LearningModule {}
