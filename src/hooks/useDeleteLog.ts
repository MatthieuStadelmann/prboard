import { Alert } from 'react-native';
import type { Equipment } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { deleteLog, previewLogDeletion } from '@/services/logService';
import { formatLoadWithUnit } from '@/format';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.logSession.deleteConfirm;

/**
 * "Delete log", asking first, from the edit form or a row of Sessions. When the log set the
 * current 1RM the question says what comes back: "This log set your 1RM (145 kg). Deleting
 * it brings back 140 kg." (P5).
 */
export const useDeleteLog = ({ onDeleted }: { onDeleted: () => void }) => {
  const db = useDatabase();

  const confirmDelete = async (logId: string, equipment: Equipment) => {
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
            onDeleted();
          } catch {
            showWriteFailure();
          }
        },
      },
    ]);
  };

  return { confirmDelete };
};
