export interface MatchmakingWeights {
  community: number;
  age: number;
  education: number;
  careerAndIncome: number;
  location: number;
  family: number;
  lifestyle: number;
  horoscope: number;
}

export interface MatchmakingResult {
  score: number;
  eligible: boolean;
  breakdown: Record<keyof MatchmakingWeights, number>;
}
