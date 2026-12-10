import { memo, useState } from 'react';
import { getTranslations } from '@clinai/i18n';
import { TextInput } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { formatDateInput } from '@mobile/data/utils/formatDateInput';
import { parseDateInput } from '@mobile/data/utils/parseDateInput';
import { DoctorAgendaTestId } from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaTestIds';
import type { AgendaDateFieldProps } from '@mobile/features/DoctorAgenda/_Types/AgendaDateFieldProps';

const { doctorAgenda } = getTranslations('doctorAgenda');

function AgendaDateFieldComponent(props: AgendaDateFieldProps) {
  const { onGoToDate } = props;
  const [input, setInput] = useState('');

  const changeInput = (text: string) => {
    const formatted = formatDateInput(text);
    const isoDate = parseDateInput(formatted);

    setInput(formatted);

    if (isoDate) onGoToDate(isoDate);
  };

  return (
    <TextInput
      testID={DoctorAgendaTestId.DateField}
      nativeID={DoctorAgendaTestId.DateField}
      accessibilityLabel={doctorAgenda.dateLabel}
      placeholder={doctorAgenda.datePlaceholder}
      value={input}
      onChangeText={changeInput}
      keyboardType="number-pad"
      style={styles.input}
    />
  );
}

export const AgendaDateField = memo(AgendaDateFieldComponent);

const styles = StyleSheet.create((theme) => ({
  input: {
    ...theme.typography.body,
    width: 132,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text
  }
}));
