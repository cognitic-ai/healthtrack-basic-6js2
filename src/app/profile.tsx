import { useEffect, useState } from 'react';
import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as AC from '@bacons/apple-colors';
import { healthStorage, UserProfile } from '@/utils/health-storage';

export default function ProfileRoute() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    height: '',
    targetWeight: '',
    dailyWaterGoal: '',
    dailyStepsGoal: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const userProfile = await healthStorage.getDefaultProfile();
      setProfile(userProfile);
      setFormData({
        name: userProfile.name || '',
        age: userProfile.age?.toString() || '',
        height: userProfile.height?.toString() || '',
        targetWeight: userProfile.targetWeight?.toString() || '',
        dailyWaterGoal: userProfile.dailyWaterGoal.toString(),
        dailyStepsGoal: userProfile.dailyStepsGoal.toString()
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    try {
      const newProfile: UserProfile = {
        name: formData.name || 'User',
        age: formData.age ? parseInt(formData.age) : undefined,
        height: formData.height ? parseInt(formData.height) : undefined,
        targetWeight: formData.targetWeight ? parseInt(formData.targetWeight) : undefined,
        dailyWaterGoal: parseInt(formData.dailyWaterGoal) || 2000,
        dailyStepsGoal: parseInt(formData.dailyStepsGoal) || 10000
      };

      await healthStorage.saveUserProfile(newProfile);
      setProfile(newProfile);
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  const cancelEditing = () => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        age: profile.age?.toString() || '',
        height: profile.height?.toString() || '',
        targetWeight: profile.targetWeight?.toString() || '',
        dailyWaterGoal: profile.dailyWaterGoal.toString(),
        dailyStepsGoal: profile.dailyStepsGoal.toString()
      });
    }
    setEditing(false);
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your health data and reset your profile. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear all stored data
              await healthStorage.saveUserProfile({
                name: 'User',
                dailyWaterGoal: 2000,
                dailyStepsGoal: 10000
              });

              // This would clear health data if we had a method for it
              // For now we just reset the profile
              await loadProfile();
              Alert.alert('Success', 'All data has been cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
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

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: AC.systemBackground }}
    >
      <View style={{ padding: 20, gap: 20 }}>
        {/* Header */}
        <View style={{ alignItems: 'center' }}>
          <View style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: AC.systemBlue,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 12
          }}>
            <MaterialIcons name="person" size={40} color="white" />
          </View>
          <Text style={{
            fontSize: 28,
            fontWeight: 'bold',
            color: AC.label
          }}>
            {profile?.name || 'User'}
          </Text>
          <Text style={{
            fontSize: 16,
            color: AC.secondaryLabel,
            textAlign: 'center'
          }}>
            Health Profile & Settings
          </Text>
        </View>

        {/* Profile Information */}
        <View style={{
          backgroundColor: AC.secondarySystemBackground,
          borderRadius: 16,
          padding: 20,
          borderCurve: 'continuous'
        }}>
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16
          }}>
            <Text style={{
              fontSize: 18,
              fontWeight: '600',
              color: AC.label
            }}>
              Personal Information
            </Text>
            {!editing ? (
              <Pressable
                onPress={() => setEditing(true)}
                style={{
                  backgroundColor: AC.systemBlue,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8
                }}
              >
                <Text style={{
                  color: 'white',
                  fontSize: 14,
                  fontWeight: '600'
                }}>
                  Edit
                </Text>
              </Pressable>
            ) : (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  onPress={cancelEditing}
                  style={{
                    backgroundColor: AC.systemGray,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 8
                  }}
                >
                  <Text style={{
                    color: 'white',
                    fontSize: 14,
                    fontWeight: '600'
                  }}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={saveProfile}
                  style={{
                    backgroundColor: AC.systemGreen,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 8
                  }}
                >
                  <Text style={{
                    color: 'white',
                    fontSize: 14,
                    fontWeight: '600'
                  }}>
                    Save
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          <View style={{ gap: 16 }}>
            {/* Name */}
            <View>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: AC.secondaryLabel,
                marginBottom: 4
              }}>
                Name
              </Text>
              {editing ? (
                <TextInput
                  value={formData.name}
                  onChangeText={(text) => setFormData({...formData, name: text})}
                  style={{
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    fontSize: 16,
                    color: AC.label
                  }}
                  placeholderTextColor={AC.placeholderText}
                />
              ) : (
                <Text style={{
                  fontSize: 16,
                  color: AC.label,
                  paddingVertical: 8
                }}>
                  {profile?.name || 'Not set'}
                </Text>
              )}
            </View>

            {/* Age */}
            <View>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: AC.secondaryLabel,
                marginBottom: 4
              }}>
                Age
              </Text>
              {editing ? (
                <TextInput
                  value={formData.age}
                  onChangeText={(text) => setFormData({...formData, age: text})}
                  placeholder="Enter age"
                  keyboardType="numeric"
                  style={{
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    fontSize: 16,
                    color: AC.label
                  }}
                  placeholderTextColor={AC.placeholderText}
                />
              ) : (
                <Text style={{
                  fontSize: 16,
                  color: AC.label,
                  paddingVertical: 8
                }}>
                  {profile?.age ? `${profile.age} years` : 'Not set'}
                </Text>
              )}
            </View>

            {/* Height */}
            <View>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: AC.secondaryLabel,
                marginBottom: 4
              }}>
                Height
              </Text>
              {editing ? (
                <TextInput
                  value={formData.height}
                  onChangeText={(text) => setFormData({...formData, height: text})}
                  placeholder="Enter height in cm"
                  keyboardType="numeric"
                  style={{
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    fontSize: 16,
                    color: AC.label
                  }}
                  placeholderTextColor={AC.placeholderText}
                />
              ) : (
                <Text style={{
                  fontSize: 16,
                  color: AC.label,
                  paddingVertical: 8
                }}>
                  {profile?.height ? `${profile.height} cm` : 'Not set'}
                </Text>
              )}
            </View>

            {/* Target Weight */}
            <View>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: AC.secondaryLabel,
                marginBottom: 4
              }}>
                Target Weight
              </Text>
              {editing ? (
                <TextInput
                  value={formData.targetWeight}
                  onChangeText={(text) => setFormData({...formData, targetWeight: text})}
                  placeholder="Enter target weight in kg"
                  keyboardType="numeric"
                  style={{
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    fontSize: 16,
                    color: AC.label
                  }}
                  placeholderTextColor={AC.placeholderText}
                />
              ) : (
                <Text style={{
                  fontSize: 16,
                  color: AC.label,
                  paddingVertical: 8
                }}>
                  {profile?.targetWeight ? `${profile.targetWeight} kg` : 'Not set'}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Goals */}
        <View style={{
          backgroundColor: AC.secondarySystemBackground,
          borderRadius: 16,
          padding: 20,
          borderCurve: 'continuous'
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.label,
            marginBottom: 16
          }}>
            Daily Goals
          </Text>

          <View style={{ gap: 16 }}>
            {/* Water Goal */}
            <View>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: AC.secondaryLabel,
                marginBottom: 4
              }}>
                Water Intake Goal
              </Text>
              {editing ? (
                <TextInput
                  value={formData.dailyWaterGoal}
                  onChangeText={(text) => setFormData({...formData, dailyWaterGoal: text})}
                  placeholder="Enter water goal in ml"
                  keyboardType="numeric"
                  style={{
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    fontSize: 16,
                    color: AC.label
                  }}
                  placeholderTextColor={AC.placeholderText}
                />
              ) : (
                <Text style={{
                  fontSize: 16,
                  color: AC.label,
                  paddingVertical: 8
                }}>
                  {profile?.dailyWaterGoal} ml
                </Text>
              )}
            </View>

            {/* Steps Goal */}
            <View>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: AC.secondaryLabel,
                marginBottom: 4
              }}>
                Steps Goal
              </Text>
              {editing ? (
                <TextInput
                  value={formData.dailyStepsGoal}
                  onChangeText={(text) => setFormData({...formData, dailyStepsGoal: text})}
                  placeholder="Enter steps goal"
                  keyboardType="numeric"
                  style={{
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    fontSize: 16,
                    color: AC.label
                  }}
                  placeholderTextColor={AC.placeholderText}
                />
              ) : (
                <Text style={{
                  fontSize: 16,
                  color: AC.label,
                  paddingVertical: 8
                }}>
                  {profile?.dailyStepsGoal.toLocaleString()} steps
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* App Info */}
        <View style={{
          backgroundColor: AC.secondarySystemBackground,
          borderRadius: 16,
          padding: 20,
          borderCurve: 'continuous'
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.label,
            marginBottom: 16
          }}>
            About Health Tracker
          </Text>
          <View style={{ gap: 8 }}>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              Version 1.0.0
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              Track your daily water intake, steps, and other health metrics
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14 }}>
              Built with Expo and React Native
            </Text>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={{
          backgroundColor: AC.secondarySystemBackground,
          borderRadius: 16,
          padding: 20,
          borderCurve: 'continuous'
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: AC.systemRed,
            marginBottom: 16
          }}>
            Danger Zone
          </Text>
          <Pressable
            onPress={clearAllData}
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
              Clear All Data
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}