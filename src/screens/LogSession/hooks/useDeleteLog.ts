import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import type { Equipment } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { deleteLog, previewLogDeletion } from '@/services/logService';
import { formatLoadWithUnit } from '@/format';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.logSession.deleteConfirm;

/**
 * "Delete log", asking first. When the log set the current 1RM the question says what
 * comes back: "This log set your 1RM (145 kg). Deleting it brings back 140 kg." (P5).
 */
export const useDeleteLog = ({
  logId,
  equipment,
  leave,
}: {
  /** `undefined` for a new log: nothing to delete. */
  logId: string | undefined;
  equipment: Equipment;
  leave: (exit: () => void) => void;
}) => {
  const db = useDatabase();
  const navigation = useNavigation();

  const confirmDelete = async () => {
    if (!logId) return;
    const preview = await previewLogDeletion(db, logId);
    const message =
      preview &&
      (preview.restoredKg === null
        ? copy.leavesNone(formatLoadWithUnit(preview.removedKg, equipment))
        : copy.restores(
            formatLoadWithUnit(preview.removedKg, equipment),
            formatLoadWithUnit(preview.restoredKg, equipment),
          ));
    Alert.alert(copy.title, message ?? undefined, [
      { text: copy.cancel, style: 'cancel' },
      {
        text: copy.delete,
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLog(db, logId);
            leave(() => navigation.goBack());
          } catch {
            showWriteFailure();
          }
        },
      },
    ]);
  };

  return { confirmDelete };
};
