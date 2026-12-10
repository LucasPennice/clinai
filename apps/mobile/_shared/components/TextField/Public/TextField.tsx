import { memo } from 'react';
import { Text, TextInput, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import type { TextFieldProps } from './types';

function TextFieldComponent(props: TextFieldProps) {
  const {
    label,
    value,
    onChangeText,
    onSubmitEditing,
    secureTextEntry,
    keyboardType,
    autoComplete,
    textContentType,
    returnKeyType,
    editable,
    testID
  } = props;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={testID}
        nativeID={testID}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
        textContentType={textContentType}
        returnKeyType={returnKeyType}
        editable={editable}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
    </View>
  );
}

export const TextField = memo(TextFieldComponent);

const styles = StyleSheet.create((theme) => ({
  field: {
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  input: {
    ...theme.typography.body,
    height: theme.sizes.control,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text
  }
}));
