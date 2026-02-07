import { useEffect, useState } from 'react';
import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as AC from '@bacons/apple-colors';
import { healthStorage, HealthData, UserProfile } from '@/utils/health-storage';

export default function ActivityRoute() {
  const [todaysData, setTodaysData] = useState<HealthData | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [customSteps, setCustomSteps] = useState('');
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

  const updateSteps = async (steps: number) => {
    try {
      const updatedData = await healthStorage.updateTodaysSteps(steps);
      setTodaysData(updatedData);
    } catch (error) {
      console.error('Error updating steps:', error);
      Alert.alert('Error', 'Failed to update steps');
    }
  };

  const addSteps = async (additionalSteps: number) => {
    const currentSteps = todaysData?.steps || 0;
    await updateSteps(currentSteps + additionalSteps);
  };

  const setCustomStepsValue = async () => {
    const steps = parseInt(customSteps);
    if (isNaN(steps) || steps < 0) {
      Alert.alert('Invalid Number', 'Please enter a valid number of steps');
      return;
    }

    await updateSteps(steps);
    setCustomSteps('');
  };

  const resetSteps = () => {
    Alert.alert(
      'Reset Steps',
      'Are you sure you want to reset today\'s step count to 0?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => updateSteps(0)
        }
      ]
    );
  };

  if (loading) {
    return (
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ flex: 1, backgroundColor: AC.systemBackground }}
      >
        <View style={{ padding: 20, alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
          <Text style={{ fontSize: 18, color: AC.secondaryLabel }}>Loading...</Text>
        </View>
      </ScrollView>
    );
  }

  const stepsProgress = profile ? (todaysData?.steps || 0) / profile.dailyStepsGoal : 0;
  const remainingSteps = profile ? Math.max(profile.dailyStepsGoal - (todaysData?.steps || 0), 0) : 0;

  // Calculate approximate distance and calories (rough estimates)
  const distanceKm = ((todaysData?.steps || 0) * 0.76) / 1000; // Average step length ~76cm
  const caloriesBurned = (todaysData?.steps || 0) * 0.04; // Rough estimate ~0.04 calories per step

  const quickStepAmounts = [500, 1000, 2000, 5000];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: AC.systemBackground }}
    >
      <View style={{ padding: 20, gap: 20 }}>
        {/* Header */}
        <View style={{ alignItems: 'center' }}>
          <MaterialIcons name="directions-walk" size={48} color={AC.systemGreen} />
          <Text style={{
            fontSize: 28,
            fontWeight: 'bold',
            color: AC.label,
            marginTop: 8
          }}>
            Activity Tracking
          </Text>
          <Text style={{
            fontSize: 16,
            color: AC.secondaryLabel,
            textAlign: 'center'
          }}>
            Track your daily movement and exercise
          </Text>
        </View>

        {/* Current Progress */}
        <View style={{
          backgroundColor: AC.secondarySystemBackground,
          borderRadius: 16,
          padding: 20,
          borderCurve: 'continuous',
          alignItems: 'center'
        }}>
          <Text style={{
            fontSize: 48,
            fontWeight: 'bold',
            color: AC.systemGreen,
            fontVariant: ['tabular-nums']
          }}>
            {(todaysData?.steps || 0).toLocaleString()}
          </Text>
          <Text style={{
            fontSize: 16,
            color: AC.secondaryLabel,
            marginBottom: 16
          }}>
            steps today
          </Text>

          {/* Large Progress Ring */}
          <View style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: AC.tertiarySystemBackground,
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            marginBottom: 16
          }}>
            <View style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: AC.systemBackground,
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <Text style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: AC.systemGreen
              }}>
                {Math.round(stepsProgress * 100)}%
              </Text>
            </View>
          </View>

          <Text style={{
            fontSize: 14,
            color: AC.secondaryLabel,
            textAlign: 'center'
          }}>
            Goal: {profile?.dailyStepsGoal.toLocaleString()} steps
          </Text>

          {remainingSteps > 0 && (
            <Text style={{
              fontSize: 14,
              color: AC.systemOrange,
              textAlign: 'center',
              marginTop: 4
            }}>
              {remainingSteps.toLocaleString()} steps remaining
            </Text>
          )}

          {stepsProgress >= 1 && (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 8,
              paddingHorizontal: 12,
              paddingVertical: 6,
              backgroundColor: AC.systemGreen,
              borderRadius: 12
            }}>
              <MaterialIcons name="check-circle" size={16} color="white" />
              <Text style={{
                color: 'white',
                fontSize: 14,
                fontWeight: '600',
                marginLeft: 4
              }}>
                Goal achieved!
              </Text>
            </View>
          )}
        </View>

        {/* Activity Stats */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{
            flex: 1,
            backgroundColor: AC.secondarySystemBackground,
            borderRadius: 12,
            padding: 16,
            alignItems: 'center',
            borderCurve: 'continuous'
          }}>
            <MaterialIcons name="place" size={24} color={AC.systemBlue} />
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: AC.label,
              marginTop: 4,
              fontVariant: ['tabular-nums']
            }}>
              {distanceKm.toFixed(2)}
            </Text>
            <Text style={{
              fontSize: 12,
              color: AC.secondaryLabel,
              textAlign: 'center'
            }}>
              km walked
            </Text>
          </View>

          <View style={{
            flex: 1,
            backgroundColor: AC.secondarySystemBackground,
            borderRadius: 12,
            padding: 16,
            alignItems: 'center',
            borderCurve: 'continuous'
          }}>
            <MaterialIcons name="local-fire-department" size={24} color={AC.systemOrange} />
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: AC.label,
              marginTop: 4,
              fontVariant: ['tabular-nums']
            }}>
              {Math.round(caloriesBurned)}
            </Text>
            <Text style={{
              fontSize: 12,
              color: AC.secondaryLabel,
              textAlign: 'center'
            }}>
              calories
            </Text>
          </View>
        </View>

        {/* Manual Step Entry */}
        <View>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.label,
            marginBottom: 12
          }}>
            Update Step Count
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={customSteps}
              onChangeText={setCustomSteps}
              placeholder="Enter total steps"
              keyboardType="numeric"
              style={{
                flex: 1,
                backgroundColor: AC.secondarySystemBackground,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 16,
                color: AC.label
              }}
              placeholderTextColor={AC.placeholderText}
            />
            <Pressable
              onPress={setCustomStepsValue}
              style={{
                backgroundColor: AC.systemGreen,
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderRadius: 12,
                justifyContent: 'center'
              }}
            >
              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: '600'
              }}>
                Set
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Quick Add Steps */}
        <View>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.label,
            marginBottom: 12
          }}>
            Quick Add Steps
          </Text>
          <View style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8
          }}>
            {quickStepAmounts.map((amount) => (
              <Pressable
                key={amount}
                onPress={() => addSteps(amount)}
                style={{
                  backgroundColor: AC.systemGreen,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderRadius: 12,
                  minWidth: '22%',
                  alignItems: 'center'
                }}
              >
                <Text style={{
                  color: 'white',
                  fontSize: 16,
                  fontWeight: '600'
                }}>
                  +{amount.toLocaleString()}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Activity Tips */}
        <View style={{
          backgroundColor: AC.secondarySystemBackground,
          borderRadius: 16,
          padding: 20,
          borderCurve: 'continuous'
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <MaterialIcons name="lightbulb" size={20} color={AC.systemOrange} />
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: AC.label,
              marginLeft: 8
            }}>
              Activity Tips
            </Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Take the stairs instead of elevators
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Park farther away and walk the extra distance
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Take short walking breaks during work
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Walk or bike for short errands instead of driving
            </Text>
          </View>
        </View>

        {/* Reset Button */}
        <Pressable
          onPress={resetSteps}
          style={{
            backgroundColor: AC.systemRed,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 12,
            alignItems: 'center'
          }}
        >
          <Text style={{
            color: 'white',
            fontSize: 16,
            fontWeight: '600'
          }}>
            Reset Today's Steps
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}