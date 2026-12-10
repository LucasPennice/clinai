const toParts = (isoDate: string) => isoDate.split('-').map(Number);

export const ageOn = (birthDate: string, onDate: string) => {
  const [birthYear = 0, birthMonth = 0, birthDay = 0] = toParts(birthDate);
  const [year = 0, month = 0, day = 0] = toParts(onDate);
  const hasHadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);

  return year - birthYear - (hasHadBirthday ? 0 : 1);
};
