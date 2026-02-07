import { useEffect, useState } from 'react';
import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as AC from '@bacons/apple-colors';
import { healthStorage, HealthData, UserProfile } from '@/utils/health-storage';

export default function WaterRoute() {
  const [todaysData, setTodaysData] = useState<HealthData | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [customAmount, setCustomAmount] = useState('');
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

  const addWater = async (amount: number) => {
    try {
      const updatedData = await healthStorage.updateTodaysWater(amount);
      setTodaysData(updatedData);
    } catch (error) {
      console.error('Error adding water:', error);
      Alert.alert('Error', 'Failed to add water intake');
    }
  };

  const addCustomWater = async () => {
    const amount = parseInt(customAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid number greater than 0');
      return;
    }

    await addWater(amount);
    setCustomAmount('');
  };

  const resetWaterIntake = () => {
    Alert.alert(
      'Reset Water Intake',
      'Are you sure you want to reset today\'s water intake to 0?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            if (todaysData) {
              const resetData = { ...todaysData, waterIntake: 0 };
              await healthStorage.saveHealthData(resetData);
              setTodaysData(resetData);
            }
          }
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

  const waterProgress = profile ? (todaysData?.waterIntake || 0) / profile.dailyWaterGoal : 0;
  const remainingWater = profile ? Math.max(profile.dailyWaterGoal - (todaysData?.waterIntake || 0), 0) : 0;

  const quickAmounts = [125, 250, 350, 500, 750, 1000];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: AC.systemBackground }}
    >
      <View style={{ padding: 20, gap: 20 }}>
        {/* Header */}
        <View style={{ alignItems: 'center' }}>
          <MaterialIcons name="local-drink" size={48} color={AC.systemBlue} />
          <Text style={{
            fontSize: 28,
            fontWeight: 'bold',
            color: AC.label,
            marginTop: 8
          }}>
            Water Tracking
          </Text>
          <Text style={{
            fontSize: 16,
            color: AC.secondaryLabel,
            textAlign: 'center'
          }}>
            Stay hydrated throughout the day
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
            color: AC.systemBlue,
            fontVariant: ['tabular-nums']
          }}>
            {todaysData?.waterIntake || 0}
          </Text>
          <Text style={{
            fontSize: 16,
            color: AC.secondaryLabel,
            marginBottom: 16
          }}>
            ml consumed today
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
                color: AC.systemBlue
              }}>
                {Math.round(waterProgress * 100)}%
              </Text>
            </View>
          </View>

          <Text style={{
            fontSize: 14,
            color: AC.secondaryLabel,
            textAlign: 'center'
          }}>
            Goal: {profile?.dailyWaterGoal}ml
          </Text>

          {remainingWater > 0 && (
            <Text style={{
              fontSize: 14,
              color: AC.systemOrange,
              textAlign: 'center',
              marginTop: 4
            }}>
              {remainingWater}ml remaining
            </Text>
          )}

          {waterProgress >= 1 && (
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

        {/* Quick Add Buttons */}
        <View>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.label,
            marginBottom: 12
          }}>
            Quick Add
          </Text>
          <View style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8
          }}>
            {quickAmounts.map((amount) => (
              <Pressable
                key={amount}
                onPress={() => addWater(amount)}
                style={{
                  backgroundColor: AC.systemBlue,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderRadius: 12,
                  minWidth: '30%',
                  alignItems: 'center'
                }}
              >
                <Text style={{
                  color: 'white',
                  fontSize: 16,
                  fontWeight: '600'
                }}>
                  +{amount}ml
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Custom Amount */}
        <View>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.label,
            marginBottom: 12
          }}>
            Custom Amount
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={customAmount}
              onChangeText={setCustomAmount}
              placeholder="Enter ml"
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
              onPress={addCustomWater}
              style={{
                backgroundColor: AC.systemBlue,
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
                Add
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Water Tips */}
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
              Hydration Tips
            </Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Start your day with a glass of water
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Drink water before, during, and after exercise
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Keep a water bottle nearby as a reminder
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              • Eat water-rich foods like fruits and vegetables
            </Text>
          </View>
        </View>

        {/* Reset Button */}
        <Pressable
          onPress={resetWaterIntake}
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
            Reset Today's Water Intake
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}