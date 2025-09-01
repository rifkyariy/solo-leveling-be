export enum QuestCategory {
    FITNESS_HEALTH = 'Fitness & Health',
    MENTAL_WELLBEING = 'Mental Wellbeing',
    PRODUCTIVITY = 'Productivity',
    LEARNING_SKILLS = 'Learning & Skills',
    SOCIAL_CONNECTIONS = 'Social Connections',
    CAREER_FINANCE = 'Career & Finance',
    CREATIVE_HOBBIES = 'Creative & Hobbies',
}

export enum QuestDifficulty {
    EASY = 'Easy',
    MEDIUM = 'Medium',
    HARD = 'Hard',
    CHALLENGE = 'Challenge',
}

export class QuestPreference {
    focus: QuestCategory;
    difficulty: QuestDifficulty;
    dailyQuestCount: number;
    personalGoals: string;
}
