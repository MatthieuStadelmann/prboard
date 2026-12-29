import { Alert } from 'react-native';
import { toCalendarDay } from '@/domain/dates';
import { useDatabase } from '@/db/useDatabase';
import { saveTypedOneRepMax, type LiftOverview } from '@/services/liftService';
import { acceptPrOffer, saveNewLog } from '@/services/logService';
import { saveBodyweight } from '@/services/profileService';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';
import {
  buildTestSets,
  planTestSessions,
  TEST_BODYWEIGHT_KG,
  TEST_START_ONE_REP_MAX_KG,
  TEST_WEEKS,
} from '../utils/testData';

const copy = strings.lifts.list.devFillTestData;

const daysBefore = (today: Date, days: number) =>
  toCalendarDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() - days));

/**
 * Local dev only: gives every lift on the list a tested 1RM ten weeks back and a session
 * a week since, saved as Log session saves them; every PR sheet is answered yes. Adds to
 * what's there; "Back to onboarding" clears it.
 */
export const useFillTestData = (lifts: LiftOverview[], reload: () => void) => {
  const db = useDatabase();

  const fill = async () => {
    const today = new Date();
    try {
      await saveBodyweight(db, TEST_BODYWEIGHT_KG);
      for (const [index, lift] of lifts.entries()) {
        let oneRepMaxKg = TEST_START_ONE_REP_MAX_KG[lift.key];
        await saveTypedOneRepMax(
          db,
          lift.id,
          { kg: oneRepMaxKg, source: 'tested' },
          daysBefore(today, TEST_WEEKS * 7),
        );
        for (const session of planTestSessions(index)) {
          const { log, prOffer } = await saveNewLog(db, {
            liftId: lift.id,
            date: daysBefore(today, session.daysAgo),
            note: session.note,
            percent: lift.equipment === 'barbell' ? session.percent : null,
            sets: buildTestSets(session.sets, oneRepMaxKg, lift.equipment),
          });
          if (prOffer) {
            await acceptPrOffer(db, log, prOffer);
            oneRepMaxKg = prOffer.oneRepMax.kg;
          }
        }
      }
      reload();
    } catch {
      showWriteFailure();
    }
  };

  const confirmFill = () =>
    Alert.alert(copy.title, copy.body, [
      { text: copy.cancel, style: 'cancel' },
      { text: copy.fill, onPress: fill },
    ]);

  return { confirmFill };
};
