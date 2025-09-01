import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private supabase: SupabaseClient;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_KEY');
    
    if (!supabaseUrl || !supabaseKey) {
        this.logger.error('Supabase URL and Service Key must be provided in .env file');
        throw new Error('Supabase URL and Service Key must be provided in .env file');
    }

    // --- DEBUG LOGGING ADDED ---
    const keyForLogging = `${supabaseKey.substring(0, 5)}...${supabaseKey.substring(supabaseKey.length - 5)}`;
    this.logger.log(`Initializing Supabase client with URL: ${supabaseUrl} and key: ${keyForLogging}`);
    
    this.supabase = createClient(supabaseUrl, supabaseKey);
    this.logger.log('Supabase client initialized successfully.');
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }
}
