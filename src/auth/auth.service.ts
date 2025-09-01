import { Injectable, UnauthorizedException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { SupabaseService } from '../supabase/supabase.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { User } from '../user/entities/user.entity';
import { QuestCategory, QuestDifficulty } from '../user/entities/quest-preference.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private supabaseService: SupabaseService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async signIn(loginDto: LoginUserDto): Promise<{ access_token: string; user: User }> {
    const supabase = this.supabaseService.getClient();
    const { email, password } = loginDto;
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (authError) {
        throw new UnauthorizedException(authError.message);
    }
    
    const userProfile = await this.userService.findByAuthId(authData.user.id);
    if (!userProfile) {
        throw new InternalServerErrorException('User profile not found after login.');
    }
    
    // Use the auth_id (UUID) as the subject of the JWT for auth operations
    const payload = { sub: userProfile.auth_id, email: userProfile.email };
    const accessToken = await this.jwtService.signAsync(payload);

    return { access_token: accessToken, user: userProfile };
  }
  
  async register(registerDto: RegisterUserDto): Promise<User> {
    const supabase = this.supabaseService.getClient();
    const { email, password, name } = registerDto;
    
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
    });

    if (authError) {
        if(authError.message.includes('already registered')) {
            throw new ConflictException('User already registered');
        }
        throw new InternalServerErrorException(authError.message);
    }

    if (!authData.user) {
        throw new InternalServerErrorException('User could not be created in authentication system.');
    }

    const newUserProfile: Omit<User, 'id' | 'created_at'> = {
        auth_id: authData.user.id,
        email,
        name,
        photo_url: null, // Corrected to snake_case
        game_info: { level: 1, experience: 0, characterAttributes: { strength: 10, agility: 10, intelligence: 10, stamina: 10 } }, // Corrected to snake_case
        achievements: [],
        progress: { currentStreak: 0, longestStreak: 0, questsCompleted: 0 },
        quest_preference: { focus: QuestCategory.PRODUCTIVITY, difficulty: QuestDifficulty.EASY, dailyQuestCount: 3, personalGoals: '' } // Corrected to snake_case
    };

    try {
        const createdProfile = await this.userService.create(newUserProfile);
        return createdProfile;
    } catch(dbError) {
        console.error("Failed to create user profile, auth user might be orphaned:", authData.user.id);
        
        // It's good practice to try and clean up the auth user if the profile creation fails
        await supabase.auth.admin.deleteUser(authData.user.id);
        
        const isDevelopment = this.configService.get<string>('NODE_ENV') !== 'production';
        const errorMessage = isDevelopment 
            ? dbError.message // In dev, show the detailed error from the UserService
            : 'Failed to create user profile in database.'; // In prod, show a generic error

        throw new InternalServerErrorException(errorMessage);
    }
  }
  
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{ message: string }> {
      const supabase = this.supabaseService.getClient();
      const { email } = forgotPasswordDto;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: 'https://yourapp.com/update-password', // URL to your password reset page
      });

      if (error) {
          console.error('Forgot Password Error:', error.message);
      }
      
      return { message: 'If an account with that email exists, a password reset link has been sent.' };
  }
}
