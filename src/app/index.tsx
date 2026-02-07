import { useEffect, useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as AC from '@bacons/apple-colors';
import { healthStorage, HealthData, UserProfile } from '@/utils/health-storage';

export default function DashboardRoute() {
  const [todaysData, setTodaysData] = useState<HealthData | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [data, userProfile] = await Promise.all([
        healthStorage.getTodaysData(),
        healthStorage.getDefaultProfile()
      ]);
      setTodaysData(data);
      setProfile(userProfile);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickAddWater = async (amount: number) => {
    try {
      const updatedData = await healthStorage.updateTodaysWater(amount);
      setTodaysData(updatedData);
    } catch (error) {
      console.error('Error adding water:', error);
    }
  };

  if (loading) {
    return (
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ flex: 1, backgroundColor: AC.systemBackground }}
      >
        <View style={{ padding: 20, alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
          <Text style={{ fontSize: 18, color: AC.secondaryLabel }}>Loading your health data...</Text>
        </View>
      </ScrollView>
    );
  }

  const waterProgress = profile ? (todaysData?.waterIntake || 0) / profile.dailyWaterGoal : 0;
  const stepsProgress = profile ? (todaysData?.steps || 0) / profile.dailyStepsGoal : 0;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: AC.systemBackground }}
    >
      <View style={{ padding: 20, gap: 20 }}>
        {/* Welcome Header */}
        <View>
          <Text style={{
            fontSize: 28,
            fontWeight: 'bold',
            color: AC.label,
            marginBottom: 4
          }}>
            Good day, {profile?.name}!
          </Text>
          <Text style={{
            fontSize: 16,
            color: AC.secondaryLabel
          }}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Text>
        </View>

        {/* Health Metrics Cards */}
        <View style={{ gap: 16 }}>
          {/* Water Intake Card */}
          <View style={{
            backgroundColor: AC.secondarySystemBackground,
            borderRadius: 16,
            padding: 20,
            borderCurve: 'continuous'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <MaterialIcons name="local-drink" size={24} color={AC.systemBlue} />
              <Text style={{
                fontSize: 18,
                fontWeight: '600',
                color: AC.label,
                marginLeft: 8
              }}>
                Water Intake
              </Text>
            </View>
            <Text style={{
              fontSize: 32,
              fontWeight: 'bold',
              color: AC.systemBlue,
              fontVariant: ['tabular-nums']
            }}>
              {todaysData?.waterIntake || 0}ml
            </Text>
            <Text style={{
              fontSize: 14,
              color: AC.secondaryLabel,
              marginBottom: 12
            }}>
              Goal: {profile?.dailyWaterGoal}ml ({(waterProgress * 100).toFixed(0)}%)
            </Text>

            {/* Progress Bar */}
            <View style={{
              height: 8,
              backgroundColor: AC.tertiarySystemBackground,
              borderRadius: 4,
              marginBottom: 12
            }}>
              <View style={{
                height: '100%',
                width: `${Math.min(waterProgress * 100, 100)}%`,
                backgroundColor: AC.systemBlue,
                borderRadius: 4
              }} />
            </View>

            {/* Quick Add Buttons */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => quickAddWater(250)}
                style={{
                  backgroundColor: AC.systemBlue,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                  flex: 1
                }}
              >
                <Text style={{
                  color: 'white',
                  textAlign: 'center',
                  fontWeight: '600'
                }}>
                  +250ml
                </Text>
              </Pressable>
              <Pressable
                onPress={() => quickAddWater(500)}
                style={{
                  backgroundColor: AC.systemBlue,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                  flex: 1
                }}
              >
                <Text style={{
                  color: 'white',
                  textAlign: 'center',
                  fontWeight: '600'
                }}>
                  +500ml
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Steps Card */}
          <View style={{
            backgroundColor: AC.secondarySystemBackground,
            borderRadius: 16,
            padding: 20,
            borderCurve: 'continuous'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <MaterialIcons name="directions-walk" size={24} color={AC.systemGreen} />
              <Text style={{
                fontSize: 18,
                fontWeight: '600',
                color: AC.label,
                marginLeft: 8
              }}>
                Steps Today
              </Text>
            </View>
            <Text style={{
              fontSize: 32,
              fontWeight: 'bold',
              color: AC.systemGreen,
              fontVariant: ['tabular-nums']
            }}>
              {todaysData?.steps || 0}
            </Text>
            <Text style={{
              fontSize: 14,
              color: AC.secondaryLabel,
              marginBottom: 12
            }}>
              Goal: {profile?.dailyStepsGoal} ({(stepsProgress * 100).toFixed(0)}%)
            </Text>

            {/* Progress Bar */}
            <View style={{
              height: 8,
              backgroundColor: AC.tertiarySystemBackground,
              borderRadius: 4
            }}>
              <View style={{
                height: '100%',
                width: `${Math.min(stepsProgress * 100, 100)}%`,
                backgroundColor: AC.systemGreen,
                borderRadius: 4
              }} />
            </View>
          </View>

          {/* Health Summary */}
          <View style={{
            backgroundColor: AC.secondarySystemBackground,
            borderRadius: 16,
            padding: 20,
            borderCurve: 'continuous'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <MaterialIcons name="favorite" size={24} color={AC.systemRed} />
              <Text style={{
                fontSize: 18,
                fontWeight: '600',
                color: AC.label,
                marginLeft: 8
              }}>
                Today's Summary
              </Text>
            </View>

            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: AC.secondaryLabel }}>Water Progress</Text>
                <Text style={{
                  color: waterProgress >= 1 ? AC.systemGreen : AC.systemOrange,
                  fontWeight: '600'
                }}>
                  {waterProgress >= 1 ? '✓ Complete' : `${(waterProgress * 100).toFixed(0)}%`}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: AC.secondaryLabel }}>Steps Progress</Text>
                <Text style={{
                  color: stepsProgress >= 1 ? AC.systemGreen : AC.systemOrange,
                  fontWeight: '600'
                }}>
                  {stepsProgress >= 1 ? '✓ Complete' : `${(stepsProgress * 100).toFixed(0)}%`}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
