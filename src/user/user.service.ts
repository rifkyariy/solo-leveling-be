import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { User } from './entities/user.entity';
import { SupabaseService } from '../supabase/supabase.service';
import { ConfigService } from '@nestjs/config';
import { UpdateUserDto } from './dto/update-user.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UserService {
  constructor(
      private supabaseService: SupabaseService,
      private configService: ConfigService
  ) {}

  async findAll(): Promise<User[]> {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.from('users').select('*');
    if (error) {
        throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  async findOne(id: number): Promise<User> {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
    if (error || !data) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    return data;
  }
  
  async findByAuthId(auth_id: string): Promise<User | null> {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.from('users').select('*').eq('auth_id', auth_id).single();
    if(error && error.code !== 'PGRST116'){ // PGRST116 = PostgREST error for no rows found
        throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  async create(userDto: Omit<User, 'id' | 'created_at'>): Promise<User> {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase
      .from('users')
      .insert([userDto])
      .select()
      .single();

    if (error) {
        const isDevelopment = this.configService.get<string>('NODE_ENV') !== 'production';
        const errorMessage = isDevelopment 
            ? `Failed to create user profile: ${error.message}`
            : 'Failed to create user profile.';
        throw new InternalServerErrorException(errorMessage);
    }
    return data;
  }

  async update(authId: string, updateUserDto: UpdateUserDto): Promise<User> {
    const supabase = this.supabaseService.getClient();
    const { email, password, ...profileData } = updateUserDto;

    // --- 1. Update Auth User (Email/Password) ---
    if (email || password) {
        const authUpdatePayload: { email?: string; password?: string } = {};
        if (email) authUpdatePayload.email = email;
        if (password) authUpdatePayload.password = password;

        const { error: authError } = await supabase.auth.admin.updateUserById(
            authId,
            authUpdatePayload,
        );

        if (authError) {
            throw new InternalServerErrorException(`Failed to update auth user: ${authError.message}`);
        }
        // If email was changed, also update it in our public users table
        if (email) {
            profileData['email'] = email;
        }
    }

    // --- 2. Update Public User Profile ---
    if (Object.keys(profileData).length > 0) {
        const { data, error } = await supabase
            .from('users')
            .update(profileData)
            .eq('auth_id', authId)
            .select(); // REMOVED .single()
            
        if (error) {
            // This will catch actual database errors during the update
            throw new InternalServerErrorException(`Could not update user profile. Error: ${error.message}`);
        }

        if (!data || data.length === 0) {
            // This handles the case where the auth_id didn't match any user
            throw new NotFoundException(`User with auth_id ${authId} not found.`);
        }

        return data[0]; // Return the first (and only) updated record
    }
    
    // If only auth data was updated, fetch the latest profile to return
    return this.findByAuthId(authId);
  }

  async remove(authId: string): Promise<void> {
    const supabase = this.supabaseService.getClient();
    const { error } = await supabase.auth.admin.deleteUser(authId);

    if (error) {
      throw new InternalServerErrorException(`Failed to delete user: ${error.message}`);
    }
    // The ON DELETE CASCADE constraint on the users.auth_id column will automatically
    // delete the corresponding row from the public.users table.
  }
  
  async uploadProfilePhoto(authId: string, file: Express.Multer.File): Promise<User> {
    const uniqueSuffix = `${authId}-${Date.now()}`;
    const extension = path.extname(file.originalname);
    const filename = `${uniqueSuffix}${extension}`;

    const permanentStoragePath = path.join(process.cwd(), 'static', 'profile-photos');
    const permanentFilePath = path.join(permanentStoragePath, filename);

    try {
        await fs.promises.mkdir(permanentStoragePath, { recursive: true });
        await fs.promises.rename(file.path, permanentFilePath);

        const photoUrl = `/static/profile-photos/${filename}`;

        return this.update(authId, { photo_url: photoUrl });
        
    } catch (error) {
        try {
            if (fs.existsSync(file.path)) {
                await fs.promises.unlink(file.path);
            }
        } catch (cleanupError) {
            console.error('Failed to cleanup temp file:', cleanupError);
        }
        throw new InternalServerErrorException(`Failed to process photo upload: ${error.message}`);
    }
  }
}
