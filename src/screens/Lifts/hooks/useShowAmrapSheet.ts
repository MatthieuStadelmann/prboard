import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { toCalendarDay } from '@/domain/dates';
import { countsOnlySingles } from '@/domain/lifts';
import { calculatePercentLoad } from '@/domain/loads';
import { resolveBarKg } from '@/domain/percentTable';
import { useDatabase } from '@/db/useDatabase';
import { buildAmrapOfferParams } from '@/screens/AmrapOffer/utils/buildAmrapOfferParams';
import type { LiftOverview } from '@/services/liftService';
import { saveNewLog } from '@/services/logService';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.lifts.list.devShowAmrapSheet;

/** 90 % × 8 always warns: Epley reads it about 14 % above the 1RM. */
const AMRAP_PERCENT = 90;
const AMRAP_REPS = 8;

/**
 * Local dev only: saves a real AMRAP log today on the first Strength barbell lift with a 1RM
 * (2 × 5, then 90 % × 8 AMRAP), then opens the AMRAP sheet for it, as Log session does.
 * Save and closing work for real; the log stays in Sessions.
 */
export const useShowAmrapSheet = (lifts: LiftOverview[]) => {
  const db = useDatabase();
  const navigation = useNavigation();

  const showAmrapSheet = async () => {
    const lift = lifts.find(
      (candidate) =>
        candidate.equipment === 'barbell' &&
        !countsOnlySingles(candidate) &&
        candidate.currentOneRepMax,
    );
    if (!lift?.currentOneRepMax) return Alert.alert(copy.noOneRepMax);
    const oneRepMaxKg = lift.currentOneRepMax.kg;
    try {
      const weightKg = calculatePercentLoad(
        { oneRepMaxKg, barKg: resolveBarKg(oneRepMaxKg, lift.chosenBarKg) },
        AMRAP_PERCENT,
      );
      const { log, amrapOffer } = await saveNewLog(db, {
        liftId: lift.id,
        date: toCalendarDay(new Date()),
        note: '',
        percent: null,
        sets: [
          { weightKg, reps: 5, isAmrap: false },
          { weightKg, reps: 5, isAmrap: false },
          { weightKg, reps: AMRAP_REPS, isAmrap: true },
        ],
      });
      if (!amrapOffer) return Alert.alert(copy.noOffer);
      navigation.navigate('AmrapOffer', buildAmrapOfferParams(log, amrapOffer, lift));
    } catch {
      showWriteFailure();
    }
  };

  return { showAmrapSheet };
};
