import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { SupabaseModule } from '../supabase/supabase.module';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  imports: [
      SupabaseModule,
      MulterModule.register({
          dest: './uploads', // temporary storage for uploads
      })
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
