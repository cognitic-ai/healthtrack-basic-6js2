import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HealthData {
  date: string;
  waterIntake: number; // in ml
  steps: number;
  weight?: number; // in kg
  sleep?: number; // in hours
  mood?: number; // 1-5 scale
}

export interface UserProfile {
  name: string;
  age?: number;
  height?: number; // in cm
  targetWeight?: number; // in kg
  dailyWaterGoal: number; // in ml
  dailyStepsGoal: number;
}

const HEALTH_DATA_KEY = 'health_data';
const USER_PROFILE_KEY = 'user_profile';

export const healthStorage = {
  async saveHealthData(data: HealthData): Promise<void> {
    try {
      const existingData = await this.getAllHealthData();
      const existingIndex = existingData.findIndex(item => item.date === data.date);

      if (existingIndex >= 0) {
        existingData[existingIndex] = data;
      } else {
        existingData.push(data);
      }

      await AsyncStorage.setItem(HEALTH_DATA_KEY, JSON.stringify(existingData));
    } catch (error) {
      console.error('Error saving health data:', error);
      throw error;
    }
  },

  async getHealthDataByDate(date: string): Promise<HealthData | null> {
    try {
      const allData = await this.getAllHealthData();
      return allData.find(item => item.date === date) || null;
    } catch (error) {
      console.error('Error getting health data by date:', error);
      return null;
    }
  },

  async getAllHealthData(): Promise<HealthData[]> {
    try {
      const data = await AsyncStorage.getItem(HEALTH_DATA_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting all health data:', error);
      return [];
    }
  },

  async getTodaysData(): Promise<HealthData> {
    const today = new Date().toDateString();
    const todaysData = await this.getHealthDataByDate(today);

    if (todaysData) {
      return todaysData;
    }

    // Return default data for today
    const defaultData: HealthData = {
      date: today,
      waterIntake: 0,
      steps: 0,
    };

    await this.saveHealthData(defaultData);
    return defaultData;
  },

  async updateTodaysWater(amount: number): Promise<HealthData> {
    const todaysData = await this.getTodaysData();
    todaysData.waterIntake += amount;
    await this.saveHealthData(todaysData);
    return todaysData;
  },

  async updateTodaysSteps(steps: number): Promise<HealthData> {
    const todaysData = await this.getTodaysData();
    todaysData.steps = steps;
    await this.saveHealthData(todaysData);
    return todaysData;
  },

  async saveUserProfile(profile: UserProfile): Promise<void> {
    try {
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Error saving user profile:', error);
      throw error;
    }
  },

  async getUserProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(USER_PROFILE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  },

  async getDefaultProfile(): Promise<UserProfile> {
    const existingProfile = await this.getUserProfile();

    if (existingProfile) {
      return existingProfile;
    }

    const defaultProfile: UserProfile = {
      name: 'User',
      dailyWaterGoal: 2000, // 2 liters
      dailyStepsGoal: 10000,
    };

    await this.saveUserProfile(defaultProfile);
    return defaultProfile;
  },
};