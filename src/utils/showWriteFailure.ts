import { Alert } from 'react-native';
import { strings } from '@/strings';

const copy = strings.common.writeFailure;

/** Tells the user a save didn't happen, instead of a button that silently does nothing. */
export const showWriteFailure = () => Alert.alert(copy.title, copy.body);
