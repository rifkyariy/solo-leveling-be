import { UserAchievement } from './user-achievement.entity';
import { UserProgress } from './user-progress.entity';
import { QuestPreference } from './quest-preference.entity';

export class User {
  id: number;
  auth_id: string;
  email: string;
  name: string;
  photo_url?: string; // Corrected to snake_case
  game_info: { // Corrected to snake_case
    level: number;
    experience: number;
    characterAttributes: {
      strength: number;
      agility: number;
      intelligence: number;
      stamina: number;
    };
  };
  achievements: UserAchievement[];
  progress: UserProgress;
  quest_preference: QuestPreference; // Corrected to snake_case
  created_at?: Date;
}
