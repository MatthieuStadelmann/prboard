import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { toCalendarDay } from '@/domain/dates';
import { useDatabase } from '@/db/useDatabase';
import type { LiftOverview } from '@/services/liftService';
import { saveNewLog } from '@/services/logService';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.lifts.list.devShowAmrapSheet;

/** 90 % × 8 always warns: Epley reads it about 14 % above the 1RM. */
const AMRAP_PERCENT = 90;
const AMRAP_REPS = 8;
const PLATE_PAIR_KG = 2.5;

/**
 * Local dev only: saves a real AMRAP log today on the first barbell lift with a 1RM
 * (2 × 5, then 90 % × 8 AMRAP), then opens the AMRAP sheet for it, as Log session does.
 * Save and closing work for real; the log stays in Sessions.
 */
export const useShowAmrapSheet = (lifts: LiftOverview[]) => {
  const db = useDatabase();
  const navigation = useNavigation();

  const showAmrapSheet = async () => {
    const lift = lifts.find(
      (candidate) => candidate.equipment === 'barbell' && candidate.currentOneRepMax,
    );
    if (!lift?.currentOneRepMax) return Alert.alert(copy.noOneRepMax);
    const weightKg =
      Math.floor((lift.currentOneRepMax.kg * AMRAP_PERCENT) / 100 / PLATE_PAIR_KG) * PLATE_PAIR_KG;
    try {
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
      navigation.navigate('AmrapOffer', {
        log: { id: log.id, liftId: log.liftId, date: log.date },
        offer: amrapOffer,
        liftKey: lift.key,
        equipment: lift.equipment,
      });
    } catch {
      showWriteFailure();
    }
  };

  return { showAmrapSheet };
};
