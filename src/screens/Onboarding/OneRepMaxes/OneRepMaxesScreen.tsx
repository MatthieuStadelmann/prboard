import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { OneRepMaxField, useOneRepMaxDrafts } from '@/components/OneRepMaxField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { LIFTS } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, layout, textStyles } from '@/theme';
import { useFinishOnboarding } from './hooks/useFinishOnboarding';

const copy = strings.onboarding.oneRepMaxes;

// Onboarding's only step: all six lifts, an empty field keeps the lift without a 1RM
// (section 6). Design: "After D · Your 1RMs, one step" on the Welcome canvas.
// Design gap (canvas MinOnboardMaxes): the estimate sits in the right-hand box as a
// stepper to nudge it (section 2), instead of a "≈ kg" label under the row, and the
// set's reps are a 1–10 stepper instead of a text field.
const ALL_LIFT_KEYS = LIFTS.map((lift) => lift.key);

export const OneRepMaxesScreen = () => {
  const drafts = useOneRepMaxDrafts(ALL_LIFT_KEYS);
  const { finish, isSaving } = useFinishOnboarding();

  const onFinish = () => {
    if (!drafts.settleAll()) return;
    finish(drafts.rows.flatMap(({ key, oneRepMax }) => (oneRepMax ? [{ key, oneRepMax }] : [])));
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <BackButton />
        </View>
        {/* Six lifts, some with an estimate line, can overflow a small phone. */}
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.intro}>
            <Text style={textStyles.title} dynamicTypeRamp="largeTitle">
              {copy.title}
            </Text>
            <Text style={textStyles.body}>{copy.subtitle}</Text>
          </View>
          <View style={styles.card}>
            {drafts.rows.map((row, index) => (
              <OneRepMaxField
                key={row.key}
                row={row}
                name={strings.lifts.names[row.key]}
                isLast={index === drafts.rows.length - 1}
                onChangeText={(text) => drafts.changeText(row.key, text)}
                onSettleText={() => drafts.settleText(row.key)}
                onToggleEstimate={() => drafts.toggleEstimate(row.key)}
                onChangeReps={(reps) => drafts.changeReps(row.key, reps)}
                onNudgeEstimate={(kg) => drafts.nudgeEstimate(row.key, kg)}
              />
            ))}
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <PrimaryButton
            label={copy.cta}
            disabled={isSaving}
            testID="one-rep-maxes-finish"
            onPress={onFinish}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  header: { paddingTop: 16, paddingHorizontal: layout.screenPadding, minHeight: 68 },
  content: { paddingHorizontal: layout.screenPadding, paddingBottom: 12 },
  intro: { gap: 8, paddingTop: 16, paddingBottom: 12 },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
    paddingVertical: 2,
    paddingHorizontal: 16,
  },
  footer: { paddingTop: 12, paddingBottom: 20, paddingHorizontal: layout.screenPadding },
});
